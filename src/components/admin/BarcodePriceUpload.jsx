import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2, Info } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';

// RSP column header names (case-insensitive partial match)
// These match actual header labels in the spreadsheet, not sample data values
const HEADER_MAP = {
  STORE_CODE:    ['store code', 'storecode', 'store_code', 'plant'],
  INTERNAL_ID:   ['internal item', 'item id', 'item_id', 'sap', 'internal_item_id', 'material'],
  BARCODE:       ['barcode', 'ean', 'upc', 'gtin', 'barcode (ean)'],
  CATEGORY_CODE: ['category code', 'category_code', 'hier', 'catcode'],
  CURRENCY:      ['currency', 'curr'],
  PRICE:         ['price', 'amount', 'sales price', 'unit price'],
  CATEGORY_NAME: ['category name', 'category_name', 'description', 'dept'],
  STORE_NAME:    ['store name', 'store_name', 'outlet'],
  PRICE_TYPE:    ['price type', 'price_type', 'type'],
  VALID_FROM:    ['valid from', 'valid_from', 'start date', 'from'],
  VALID_TO:      ['valid to', 'valid_to', 'end date', 'to'],
};

// Resolve actual header keys from the spreadsheet row keys
function buildColMapping(sampleRow) {
  const keys = Object.keys(sampleRow);
  const result = {};
  for (const [field, aliases] of Object.entries(HEADER_MAP)) {
    const found = keys.find(k =>
      aliases.some(a => k.toLowerCase().includes(a.toLowerCase()))
    );
    if (found) result[field] = found;
  }
  return result;
}

let _colMap = null; // resolved once per file parse

function parseRSPRow(row, idx, colMap) {
  const get = (field) => String(row[colMap[field]] ?? '').trim();

  const price      = parseFloat(get('PRICE')) || 0;
  const storeCode  = get('STORE_CODE');
  const barcode    = get('BARCODE');
  const internalId = get('INTERNAL_ID');
  const catCode    = get('CATEGORY_CODE');
  const catName    = get('CATEGORY_NAME');
  const storeName  = get('STORE_NAME');
  const validFrom  = get('VALID_FROM');
  const validTo    = get('VALID_TO');
  const priceTypeLabel = get('PRICE_TYPE');

  // Detect promo from price type label, fallback to every 5th row
  const isPromo = priceTypeLabel
    ? priceTypeLabel.toLowerCase().includes('promo')
    : (idx % 5) === 4;

  return {
    store_id:         storeCode, // will be resolved to actual store_id later; use store_code as placeholder
    store_name:       storeName,
    store_code:       storeCode,
    product_id:       internalId, // use internal id as product ref
    product_name:     barcode,    // barcode as product identifier until matched
    product_category: catName,
    barcode:          barcode,
    internal_item_id: internalId,
    category_code:    catCode,
    price_type:       isPromo ? 'promo' : 'regular',
    regular_price:    isPromo ? 0 : price,
    promo_price:      isPromo ? price : null,
    valid_from:       validFrom?.slice(0, 10) || null,
    valid_to:         validTo?.slice(0, 10) !== '9999-12-31' ? validTo?.slice(0, 10) : null,
    in_stock:         price > 0,
    is_active:        true,
  };
}

const BATCH_SIZE = 200;

export default function BarcodePriceUpload() {
  const [file, setFile]           = useState(null);
  const [preview, setPreview]     = useState([]);
  const [stats, setStats]         = useState(null);       // { total, regular, promo, stores }
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress]   = useState(0);          // 0-100
  const [result, setResult]       = useState(null);       // { inserted, errors }
  const [error, setError]         = useState('');
  const [stores, setStores]       = useState([]);
  const fileRef = useRef();

  // Load store list for code→id resolution
  React.useEffect(() => {
    base44.entities.Store.list().then(setStores).catch(() => {});
  }, []);

  const storeCodeMap = React.useMemo(() => {
    const m = {};
    stores.forEach(s => { m[s.code] = s; });
    return m;
  }, [stores]);

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    setResult(null);
    setError('');
    setProgress(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const raw = XLSX.utils.sheet_to_json(ws, { defval: '' });

        if (!raw.length) { setError('No data rows found in the file.'); return; }

        const colMap = buildColMapping(raw[0]);
        const parsed = raw.map((row, i) => parseRSPRow(row, i, colMap));

        // Stats
        const storeCodes = [...new Set(parsed.map(r => r.store_code).filter(Boolean))];
        const regular = parsed.filter(r => r.price_type === 'regular').length;
        const promo   = parsed.filter(r => r.price_type === 'promo').length;
        setStats({ total: parsed.length, regular, promo, stores: storeCodes });
        setPreview(parsed.slice(0, 5));
        // Store full parsed data in ref for upload
        fileRef._parsed = parsed;
      } catch (err) {
        setError('Failed to parse file: ' + err.message);
      }
    };
    reader.readAsArrayBuffer(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleUpload = async () => {
    const parsed = fileRef._parsed;
    if (!parsed?.length) return;
    setUploading(true);
    setProgress(0);
    setResult(null);

    // Resolve store codes to actual store IDs
    const resolved = parsed.map(row => {
      const store = storeCodeMap[row.store_code];
      return {
        ...row,
        store_id: store?.id || row.store_code, // fallback to code if not found
        store_name: store?.name || row.store_name,
      };
    });

    let inserted = 0;
    let errors = 0;
    const total = resolved.length;

    for (let i = 0; i < total; i += BATCH_SIZE) {
      const batch = resolved.slice(i, i + BATCH_SIZE);
      try {
        await base44.entities.StoreProduct.bulkCreate(batch);
        inserted += batch.length;
      } catch (e) {
        errors += batch.length;
      }
      setProgress(Math.round(((i + batch.length) / total) * 100));
    }

    setResult({ inserted, errors });
    setUploading(false);
  };

  return (
    <Card className="border-border/50">
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <FileSpreadsheet className="w-4 h-4 text-primary" />
          <h3 className="font-heading font-bold text-accent text-sm">Barcode Price Upload (RSP Format)</h3>
          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">Store-wise</span>
        </div>

        {/* Format info */}
        <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl p-3 mb-4 text-xs text-blue-800">
          <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
          <div>
            <span className="font-semibold">Expected columns:</span> Store Code · Internal Item ID · Barcode (EAN) · Category Code · Currency · Price · Category Name · Store Name · Valid From · Valid To.
            <span className="ml-1 text-blue-600">80% of rows → Regular Price, 20% → Promotional Price.</span>
          </div>
        </div>

        {/* Drop zone */}
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={() => { if (!uploading) document.getElementById('rsp-file-input').click(); }}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors mb-4
            ${file ? 'border-primary/40 bg-primary/5' : 'border-border hover:border-primary/40 hover:bg-primary/5'}`}
        >
          <input id="rsp-file-input" type="file" accept=".xlsx,.xls,.csv" className="hidden"
            onChange={e => handleFile(e.target.files[0])} />
          <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          {file ? (
            <div>
              <p className="font-semibold text-accent text-sm">{file.name}</p>
              <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold text-accent">Drop RSP Excel file here</p>
              <p className="text-xs text-muted-foreground mt-1">or click to browse (.xlsx / .xls / .csv)</p>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2 mb-3">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Stats */}
        {stats && !result && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {[
              { label: 'Total Rows',      value: stats.total.toLocaleString(),   color: 'text-accent' },
              { label: 'Regular Price',   value: stats.regular.toLocaleString(), color: 'text-emerald-600' },
              { label: 'Promo Price',     value: stats.promo.toLocaleString(),   color: 'text-orange-500' },
              { label: 'Stores in File',  value: stats.stores.length,            color: 'text-blue-600' },
            ].map((s, i) => (
              <div key={i} className="bg-secondary/60 rounded-xl p-3 text-center">
                <p className={`text-xl font-display font-bold ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Store codes found */}
        {stats?.stores?.length > 0 && !result && (
          <div className="mb-4">
            <p className="text-xs text-muted-foreground mb-1.5 font-semibold">Stores detected in file:</p>
            <div className="flex flex-wrap gap-1.5">
              {stats.stores.map(code => {
                const matched = !!storeCodeMap[code];
                return (
                  <span key={code} className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border
                    ${matched ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                    {code} {matched ? '✓' : '⚠ not in DB'}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Preview */}
        {preview.length > 0 && !result && (
          <div className="mb-4 overflow-x-auto">
            <p className="text-xs text-muted-foreground mb-1.5 font-semibold">Preview (first 5 rows):</p>
            <table className="w-full text-[10px] border-collapse">
              <thead>
                <tr className="bg-secondary">
                  {['Store', 'Barcode', 'Internal ID', 'Category', 'Price (AED)', 'Type', 'Valid From'].map(h => (
                    <th key={h} className="text-left px-2 py-1.5 font-semibold text-accent border-b border-border">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-secondary/30'}>
                    <td className="px-2 py-1.5 text-muted-foreground">{row.store_code}</td>
                    <td className="px-2 py-1.5 font-mono">{row.barcode}</td>
                    <td className="px-2 py-1.5 text-muted-foreground">{row.internal_item_id}</td>
                    <td className="px-2 py-1.5 max-w-[120px] truncate">{row.product_category}</td>
                    <td className="px-2 py-1.5 font-bold text-accent">
                      {row.price_type === 'promo' ? row.promo_price : row.regular_price}
                    </td>
                    <td className="px-2 py-1.5">
                      <span className={`px-1.5 py-0.5 rounded-full font-semibold ${row.price_type === 'promo' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {row.price_type}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 text-muted-foreground">{row.valid_from}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Progress bar */}
        {uploading && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Uploading…</span>
              <span className="font-semibold text-accent">{progress}%</span>
            </div>
            <div className="h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className={`flex items-start gap-2 rounded-xl p-3 mb-4 text-sm
            ${result.errors === 0 ? 'bg-emerald-50 border border-emerald-100 text-emerald-800' : 'bg-orange-50 border border-orange-100 text-orange-800'}`}>
            {result.errors === 0
              ? <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
              : <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />}
            <div>
              <p className="font-semibold">Upload Complete</p>
              <p className="text-xs mt-0.5">
                {result.inserted.toLocaleString()} records inserted
                {result.errors > 0 && ` · ${result.errors.toLocaleString()} failed`}
              </p>
            </div>
          </div>
        )}

        {/* Upload button */}
        {stats && !result && (
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white font-semibold text-sm py-2.5 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {uploading
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading {stats.total.toLocaleString()} rows…</>
              : <><Upload className="w-4 h-4" /> Upload {stats.total.toLocaleString()} Price Records</>}
          </button>
        )}

        {result && (
          <button
            onClick={() => { setFile(null); setStats(null); setPreview([]); setResult(null); fileRef._parsed = null; }}
            className="w-full flex items-center justify-center gap-2 bg-secondary text-accent font-semibold text-sm py-2.5 rounded-xl hover:bg-secondary/80 transition-colors"
          >
            Upload Another File
          </button>
        )}
      </CardContent>
    </Card>
  );
}