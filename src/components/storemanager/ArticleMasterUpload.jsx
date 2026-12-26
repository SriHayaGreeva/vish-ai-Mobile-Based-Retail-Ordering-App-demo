import React, { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2, Download, Info } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';

// Expected columns in the Article Master upload template
const TEMPLATE_COLS = [
  'barcode', 'internal_item_id', 'product_name', 'brand', 'category_code', 'category_name',
  'regular_price', 'promo_price', 'promo_label', 'promo_start', 'promo_end',
  'stock_quantity', 'in_stock', 'uom', 'valid_from', 'valid_to'
];

// Also support the RSP native format (column header = the value in row 0 of the original file)
const RSP_PRICE_COL       = '19';
const RSP_BARCODE_COL     = '197893000934672';
const RSP_INTERNAL_COL    = '1000057714';
const RSP_CAT_CODE_COL    = '01011403';
const RSP_CAT_NAME_COL    = 'Ready Meals & Snacks Non-Veg';
const RSP_STORE_CODE_COL  = 'ZPN2';
const RSP_VALID_FROM_COL  = '2025-04-22 00:00:00';
const RSP_VALID_TO_COL    = '9999-12-31 00:00:00';

function detectFormat(firstRow) {
  const keys = Object.keys(firstRow);
  if (keys.includes(RSP_PRICE_COL)) return 'rsp';
  if (keys.includes('barcode') || keys.includes('regular_price')) return 'template';
  return 'unknown';
}

function parseTemplateRow(row, idx) {
  const isPromo = (idx % 5) === 4;
  const price = parseFloat(row['regular_price']) || 0;
  const promoPrice = parseFloat(row['promo_price']) || null;
  return {
    barcode:          String(row['barcode'] || '').trim(),
    internal_item_id: String(row['internal_item_id'] || '').trim(),
    product_name:     String(row['product_name'] || row['barcode'] || '').trim(),
    brand:            String(row['brand'] || '').trim() || null,
    product_category: String(row['category_name'] || '').trim(),
    category_code:    String(row['category_code'] || '').trim(),
    uom:              String(row['uom'] || 'EA').trim(),
    price_type:       promoPrice ? 'promo' : (isPromo ? 'promo' : 'regular'),
    regular_price:    price,
    promo_price:      promoPrice || (isPromo ? price : null),
    promo_label:      String(row['promo_label'] || '').trim() || null,
    promo_start:      row['promo_start'] ? String(row['promo_start']).slice(0, 10) : null,
    promo_end:        row['promo_end']   ? String(row['promo_end']).slice(0, 10)   : null,
    stock_quantity:   parseInt(row['stock_quantity']) || 0,
    in_stock:         row['in_stock'] !== false && row['in_stock'] !== 'false' && row['in_stock'] !== 0,
    valid_from:       row['valid_from'] ? String(row['valid_from']).slice(0, 10) : null,
    valid_to:         row['valid_to']   ? String(row['valid_to']).slice(0, 10)   : null,
    is_active:        true,
  };
}

function parseRSPRow(row, idx) {
  const price    = parseFloat(row[RSP_PRICE_COL]) || 0;
  const isPromo  = (idx % 5) === 4;
  const validTo  = String(row[RSP_VALID_TO_COL] || '').slice(0, 10);
  return {
    barcode:          String(row[RSP_BARCODE_COL] || '').trim(),
    internal_item_id: String(row[RSP_INTERNAL_COL] || '').trim(),
    product_name:     String(row[RSP_BARCODE_COL] || '').trim(),
    product_category: String(row[RSP_CAT_NAME_COL] || '').trim(),
    category_code:    String(row[RSP_CAT_CODE_COL] || '').trim(),
    store_code:       String(row[RSP_STORE_CODE_COL] || '').trim(),
    uom:              'EA',
    price_type:       isPromo ? 'promo' : 'regular',
    regular_price:    isPromo ? 0 : price,
    promo_price:      isPromo ? price : null,
    promo_label:      isPromo ? 'Promo' : null,
    stock_quantity:   0,
    in_stock:         price > 0,
    valid_from:       String(row[RSP_VALID_FROM_COL] || '').slice(0, 10) || null,
    valid_to:         validTo !== '9999-12-31' ? validTo : null,
    is_active:        true,
  };
}

const BATCH = 200;

function downloadTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([
    TEMPLATE_COLS,
    ['7893000001234', 'ART001', 'Full Cream Milk 1L', 'Almarai', '01010101', 'Dairy & Eggs', 5.50, '', '', '', '', 100, true, 'LTR', '2025-01-01', ''],
    ['7893000005678', 'ART002', 'Organic Bananas 1kg', '', '02010101', 'Fruits & Vegetables', 8.25, 6.50, '20% OFF', '2025-07-01', '2025-07-31', 200, true, 'KG', '2025-01-01', ''],
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Article Master');
  XLSX.writeFile(wb, 'article_master_template.xlsx');
}

export default function ArticleMasterUpload({ store, onDone }) {
  const [file, setFile]           = useState(null);
  const [preview, setPreview]     = useState([]);
  const [stats, setStats]         = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress]   = useState(0);
  const [result, setResult]       = useState(null);
  const [error, setError]         = useState('');
  const [user, setUser]           = useState(null);
  const parsedRef = useRef(null);

  useEffect(() => { base44.auth.me().then(setUser).catch(() => {}); }, []);

  const handleFile = (f) => {
    if (!f) return;
    setFile(f); setResult(null); setError(''); setProgress(0); parsedRef.current = null;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb   = XLSX.read(e.target.result, { type: 'array' });
        const ws   = wb.Sheets[wb.SheetNames[0]];
        const raw  = XLSX.utils.sheet_to_json(ws, { defval: '' });
        if (!raw.length) { setError('No data rows found.'); return; }

        const fmt = detectFormat(raw[0]);
        if (fmt === 'unknown') { setError('Unrecognised format. Please use the template or the RSP file.'); return; }

        const parsed = raw.map((row, i) =>
          fmt === 'rsp' ? parseRSPRow(row, i) : parseTemplateRow(row, i)
        );

        const regular = parsed.filter(r => r.price_type === 'regular').length;
        const promo   = parsed.filter(r => r.price_type === 'promo').length;
        const cats    = [...new Set(parsed.map(r => r.product_category).filter(Boolean))];
        setStats({ total: parsed.length, regular, promo, categories: cats.length, format: fmt });
        setPreview(parsed.slice(0, 5));
        parsedRef.current = parsed;
      } catch (err) {
        setError('Parse error: ' + err.message);
      }
    };
    reader.readAsArrayBuffer(f);
  };

  const handleUpload = async () => {
    const parsed = parsedRef.current;
    if (!parsed?.length || !store) return;
    setUploading(true); setProgress(0);

    const records = parsed.map(r => ({
      ...r,
      store_id:   store.id,
      store_name: store.name,
      store_code: store.code || r.store_code || '',
      product_id: r.internal_item_id || r.barcode,
    }));

    let inserted = 0, errors = 0, logBatch = [];
    for (let i = 0; i < records.length; i += BATCH) {
      const batch = records.slice(i, i + BATCH);
      try {
        const created = await base44.entities.StoreProduct.bulkCreate(batch);
        inserted += batch.length;
        // Queue audit-log entries for every priced article in this batch
        created.forEach((sp, idx) => {
          const r = batch[idx];
          if (user && (r.regular_price || r.promo_price)) {
            logBatch.push({
              store_product_id: sp.id,
              store_id:         store.id,
              store_name:       store.name,
              store_code:       store.code || r.store_code || '',
              product_name:     r.product_name,
              barcode:          r.barcode || '',
              internal_item_id: r.internal_item_id || '',
              brand:            r.brand || '',
              change_type:      'bulk_import',
              old_regular_price: null,
              new_regular_price: r.regular_price || 0,
              old_promo_price:   null,
              new_promo_price:   r.promo_price || null,
              changed_by_id:     user.id,
              changed_by_name:   user.full_name,
              changed_by_email:  user.email,
              changed_by_role:   user.role,
              notes:             `Article Master import (${file?.name || ''})`,
            });
          }
        });
      } catch { errors += batch.length; }
      setProgress(Math.round(((i + batch.length) / records.length) * 100));
    }

    // Persist price-change audit entries in chunks (don't block UI on failure)
    for (let j = 0; j < logBatch.length; j += BATCH) {
      try { await base44.entities.PriceChangeLog.bulkCreate(logBatch.slice(j, j + BATCH)); } catch {}
    }

    setResult({ inserted, errors });
    setUploading(false);
    if (onDone) onDone();
  };

  const reset = () => {
    setFile(null); setStats(null); setPreview([]); setResult(null); setError('');
    parsedRef.current = null;
  };

  return (
    <div className="space-y-4">
      {/* Info + Template download */}
      <Card className="border-blue-100 bg-blue-50/50">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1 text-xs text-blue-800">
            <p className="font-semibold mb-1">Accepted formats</p>
            <ul className="space-y-0.5 list-disc list-inside">
              <li><span className="font-medium">Template</span> — columns: barcode, internal_item_id, product_name, <strong>brand</strong>, category_code, category_name, regular_price, promo_price, promo_label, promo_start, promo_end, stock_quantity, in_stock, uom, valid_from, valid_to</li>
              <li><span className="font-medium">RSP file</span> — the native SAFE Store RSP Excel format is auto-detected</li>
            </ul>
            <p className="mt-1 text-blue-600">80% of rows are treated as Regular Price, 20% as Promotional Price (unless promo_price column is filled).</p>
          </div>
          <button onClick={downloadTemplate} className="flex items-center gap-1 bg-blue-600 text-white text-[10px] font-semibold px-2.5 py-1.5 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap flex-shrink-0">
            <Download className="w-3 h-3" /> Template
          </button>
        </CardContent>
      </Card>

      {/* Drop zone */}
      <div
        onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
        onDragOver={e => e.preventDefault()}
        onClick={() => !uploading && document.getElementById('am-file-input').click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
          ${file ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/40 hover:bg-primary/5'}`}
      >
        <input id="am-file-input" type="file" accept=".xlsx,.xls,.csv" className="hidden"
          onChange={e => handleFile(e.target.files[0])} />
        <FileSpreadsheet className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
        {file ? (
          <div>
            <p className="font-semibold text-accent text-sm">{file.name}</p>
            <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-accent">Drop Excel / CSV file here</p>
            <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{error}
        </div>
      )}

      {/* Stats */}
      {stats && !result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Rows',     value: stats.total.toLocaleString(),    color: 'text-accent' },
            { label: 'Regular Price',  value: stats.regular.toLocaleString(),  color: 'text-emerald-600' },
            { label: 'Promo Price',    value: stats.promo.toLocaleString(),    color: 'text-orange-500' },
            { label: 'Categories',     value: stats.categories,                color: 'text-blue-600' },
          ].map((s, i) => (
            <div key={i} className="bg-secondary/60 rounded-xl p-3 text-center">
              <p className={`text-xl font-display font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Preview table */}
      {preview.length > 0 && !result && (
        <div className="overflow-x-auto">
          <p className="text-xs text-muted-foreground mb-1.5 font-semibold">Preview — first 5 rows</p>
          <table className="w-full text-[10px] border-collapse">
            <thead>
              <tr className="bg-secondary">
                {['Barcode', 'Product / ID', 'Brand', 'Category', 'Regular (AED)', 'Promo (AED)', 'Type', 'Stock', 'UOM'].map(h => (
                  <th key={h} className="text-left px-2 py-1.5 font-semibold text-accent border-b border-border whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.map((r, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-secondary/30'}>
                  <td className="px-2 py-1.5 font-mono">{r.barcode}</td>
                  <td className="px-2 py-1.5 max-w-[100px] truncate">{r.product_name || r.internal_item_id}</td>
                  <td className="px-2 py-1.5 max-w-[80px] truncate text-muted-foreground">{r.brand || '—'}</td>
                  <td className="px-2 py-1.5 max-w-[90px] truncate">{r.product_category}</td>
                  <td className="px-2 py-1.5 font-bold text-accent">{r.regular_price || '—'}</td>
                  <td className="px-2 py-1.5 text-orange-600 font-semibold">{r.promo_price || '—'}</td>
                  <td className="px-2 py-1.5">
                    <span className={`px-1.5 py-0.5 rounded-full font-semibold
                      ${r.price_type === 'promo' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {r.price_type}
                    </span>
                  </td>
                  <td className="px-2 py-1.5 text-muted-foreground">{r.stock_quantity}</td>
                  <td className="px-2 py-1.5 text-muted-foreground">{r.uom}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Progress */}
      {uploading && (
        <div>
          <div className="flex justify-between text-xs mb-1">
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
        <div className={`flex items-start gap-2 rounded-xl p-3 text-sm
          ${result.errors === 0 ? 'bg-emerald-50 border border-emerald-100 text-emerald-800' : 'bg-orange-50 border border-orange-100 text-orange-800'}`}>
          {result.errors === 0 ? <CheckCircle2 className="w-4 h-4 mt-0.5" /> : <AlertCircle className="w-4 h-4 mt-0.5" />}
          <div>
            <p className="font-semibold">Import Complete</p>
            <p className="text-xs mt-0.5">{result.inserted.toLocaleString()} records added to <strong>{store?.name}</strong>{result.errors > 0 && ` · ${result.errors} failed`}</p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      {stats && !result && (
        <button onClick={handleUpload} disabled={uploading}
          className="w-full flex items-center justify-center gap-2 bg-primary text-white font-semibold text-sm py-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors">
          {uploading
            ? <><Loader2 className="w-4 h-4 animate-spin" />Uploading {stats.total.toLocaleString()} records…</>
            : <><Upload className="w-4 h-4" />Import {stats.total.toLocaleString()} Article Records to {store?.name}</>}
        </button>
      )}

      {result && (
        <button onClick={reset}
          className="w-full flex items-center justify-center gap-2 bg-secondary text-accent font-semibold text-sm py-2.5 rounded-xl hover:bg-secondary/80 transition-colors">
          Upload Another File
        </button>
      )}
    </div>
  );
}