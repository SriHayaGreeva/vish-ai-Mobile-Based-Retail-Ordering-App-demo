import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, ShoppingBasket, DollarSign, Users, Clock, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, LineChart, Line, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import AnalyticsSummaryReport from '@/components/analytics/AnalyticsSummaryReport';

const weeklyData = [
  { day: 'Mon', baskets: 1245, revenue: 43575 },
  { day: 'Tue', baskets: 1380, revenue: 48300 },
  { day: 'Wed', baskets: 1190, revenue: 41650 },
  { day: 'Thu', baskets: 1520, revenue: 53200 },
  { day: 'Fri', baskets: 2100, revenue: 73500 },
  { day: 'Sat', baskets: 1850, revenue: 64750 },
  { day: 'Sun', baskets: 1430, revenue: 50050 },
];

const categoryData = [
  { name: 'Dairy & Eggs', value: 28 },
  { name: 'Meat & Poultry', value: 22 },
  { name: 'Fruits & Veg', value: 20 },
  { name: 'Pantry', value: 15 },
  { name: 'Beverages', value: 15 },
];

const COLORS = ['hsl(25, 95%, 53%)', 'hsl(160, 60%, 45%)', 'hsl(222, 47%, 18%)', 'hsl(43, 74%, 66%)', 'hsl(340, 65%, 55%)'];

const adoptionData = [
  { week: 'W1', users: 2400 },
  { week: 'W2', users: 5800 },
  { week: 'W3', users: 12000 },
  { week: 'W4', users: 18500 },
  { week: 'W5', users: 28000 },
  { week: 'W6', users: 42000 },
  { week: 'W7', users: 58000 },
  { week: 'W8', users: 78000 },
];

const stats = [
  { title: 'Weekly Active Baskets', value: '10,715', trend: '+18% vs last week', icon: ShoppingBasket, color: 'text-primary bg-primary/10' },
  { title: 'Avg. Order Value', value: 'AED 287', trend: '+5.2%', icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
  { title: 'Active Users (7d)', value: '78,420', trend: '+24%', icon: Users, color: 'text-blue-600 bg-blue-50' },
  { title: 'Avg. Time to Basket', value: '1.8 min', trend: '-42% from manual', icon: Clock, color: 'text-violet-600 bg-violet-50' },
];

export default function Analytics() {
  const [showReport, setShowReport] = useState(false);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {showReport && <AnalyticsSummaryReport onClose={() => setShowReport(false)} />}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-accent">Analytics Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">North Star: Weekly Active Assisted Baskets</p>
        </div>
        <Button onClick={() => setShowReport(true)} variant="outline" size="sm" className="gap-2">
          <FileText className="w-4 h-4" />
          Export Summary
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border-border/50">
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-display font-bold text-accent">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
                <p className="text-xs text-emerald-500 font-medium mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> {stat.trend}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Weekly baskets */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-heading">Weekly Assisted Baskets</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={weeklyData}>
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="baskets" fill="hsl(25, 95%, 53%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Adoption curve */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-heading">User Adoption Curve</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={adoptionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 20%, 88%)" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke="hsl(25, 95%, 53%)" strokeWidth={2.5} dot={{ fill: 'hsl(25, 95%, 53%)', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Category breakdown */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-heading">Top Categories</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
          <div className="px-6 pb-4 flex flex-wrap gap-2">
            {categoryData.map((cat, i) => (
              <span key={cat.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                {cat.name}
              </span>
            ))}
          </div>
        </Card>

        {/* Key metrics */}
        <Card className="border-border/50 lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-heading">AARRR Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { metric: 'Acquisition', value: '12,400 new users/week', bar: 82 },
                { metric: 'Activation', value: '68% complete first basket', bar: 68 },
                { metric: 'Retention', value: '54% return within 7 days', bar: 54 },
                { metric: 'Revenue', value: 'AED 3.1M GMV/week', bar: 75 },
                { metric: 'Referral', value: '22% refer a friend', bar: 22 },
              ].map(item => (
                <div key={item.metric}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-accent">{item.metric}</span>
                    <span className="text-muted-foreground text-xs">{item.value}</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.bar}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}