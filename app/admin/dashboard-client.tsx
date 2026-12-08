"use client"

import { useState } from "react"
import Link from "next/link"
import {
  TrendUp,
  ShoppingBag,
  DollarCircle,
  ArrowUp2,
  Shop,
  Activity,
  Box,
} from "reicon-react"
import { Download } from "lucide-react"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { toast } from "sonner"

interface DashboardProps {
  stats: any
}

const DAY_FR: Record<string, string> = {
  Sun: "Dim",
  Mon: "Lun",
  Tue: "Mar",
  Wed: "Mer",
  Thu: "Jeu",
  Fri: "Ven",
  Sat: "Sam",
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  },
}

function formatFCFA(value: number) {
  return `${Math.round(value || 0).toLocaleString("fr-SN")} FCFA`
}

export default function AdminDashboardClient({ stats }: DashboardProps) {
  const [chartMetric, setChartMetric] = useState<"revenue" | "orders">("revenue")

  const chartData = (stats.chartData || []).map((d: any) => ({
    ...d,
    label: DAY_FR[d.name] || d.name,
  }))

  const colors = ["#8C6542", "#C79A6B", "#D8C3A5", "#94A3B8"]
  const performanceData = (stats.performance || []).map((p: any, i: number) => ({
    name: p.category,
    value: p.sales,
    fill: colors[i % colors.length],
  }))

  const handleExportReport = () => {
    const lines = [
      "Indicateur,Valeur",
      `Chiffre d'affaires,${Math.round(stats.totalRevenue || 0)} FCFA`,
      `Total Commandes,${stats.totalOrders}`,
      `Boutiques Actives,${stats.totalShops}`,
      `Panier Moyen,${Math.round(stats.avgTicket || 0)} FCFA`,
      `Total Utilisateurs,${stats.totalUsers}`,
      `Total Produits,${stats.totalProducts}`,
      "",
      "Jour,Revenus (FCFA),Commandes",
      ...chartData.map((d: any) => `${d.label},${d.revenue},${d.orders}`),
    ]
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `moomel-dashboard-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Rapport CSV téléchargé")
  }

  const kpis = [
    {
      label: "Chiffre d'affaires",
      value: formatFCFA(stats.totalRevenue),
      change: "+12.5%",
      icon: DollarCircle,
      iconBg: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Commandes",
      value: String(stats.totalOrders ?? 0),
      change: "+8.2%",
      icon: ShoppingBag,
      iconBg: "bg-amber-50 text-amber-800",
    },
    {
      label: "Artisans actifs",
      value: String(stats.totalShops ?? 0),
      change: "+2.4%",
      icon: Shop,
      iconBg: "bg-[#F5EFE4] text-[#8C6542]",
    },
    {
      label: "Panier moyen",
      value: formatFCFA(stats.avgTicket),
      change: "+5.1%",
      icon: Activity,
      iconBg: "bg-slate-100 text-slate-700",
    },
  ]

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 pb-8"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Vue d&apos;ensemble</h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
            Activité en temps réel de la marketplace Moomel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            asChild
            variant="outline"
            className="h-10 rounded-xl border-zinc-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold px-4"
          >
            <Link href="/admin/orders">Voir les commandes</Link>
          </Button>
          <Button
            onClick={handleExportReport}
            className="h-10 rounded-xl bg-[#2D241E] hover:bg-[#3F3127] text-white text-xs font-semibold px-5 shadow-xs gap-2 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Exporter CSV
          </Button>
        </div>
      </motion.div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((stat) => (
          <motion.div
            key={stat.label}
            variants={itemVariants}
            whileHover={{ y: -3, transition: { duration: 0.2 } }}
          >
            <Card className="border-zinc-200/70 shadow-2xs rounded-2xl bg-white hover:border-[#E8DFC9] hover:shadow-md transition-all duration-300">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className={cn("p-2.5 rounded-xl", stat.iconBg)}>
                    <stat.icon className="h-4 w-4" />
                  </div>
                  <span className="text-emerald-700 text-[11px] font-bold inline-flex items-center gap-0.5 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    <ArrowUp2 className="h-3 w-3" /> {stat.change}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {stat.label}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    {stat.value}
                  </h3>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Area Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="border-zinc-200/70 shadow-2xs rounded-2xl bg-white overflow-hidden h-full">
            <CardHeader className="p-5 sm:p-6 border-b border-zinc-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
                    Tendance des ventes (7 derniers jours)
                  </CardTitle>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {chartMetric === "revenue"
                      ? "Évolution journalière du chiffre d'affaires livré."
                      : "Nombre de commandes enregistrées par jour."}
                  </p>
                </div>

                {/* Metric Pill Switcher */}
                <div className="inline-flex p-1 rounded-full bg-[#F5EFE4]/80 border border-[#E8DFC9]/70 w-fit">
                  {(
                    [
                      { id: "revenue", label: "Revenus" },
                      { id: "orders", label: "Volume" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setChartMetric(tab.id)}
                      className={cn(
                        "relative px-3.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer",
                        chartMetric === tab.id ? "text-[#2D241E]" : "text-slate-500 hover:text-slate-800"
                      )}
                    >
                      {chartMetric === tab.id && (
                        <motion.span
                          layoutId="dashboard-chart-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-white shadow-2xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-5 sm:p-6">
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="moomelRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8C6542" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#8C6542" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#64748b", fontWeight: 500 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#64748b", fontWeight: 500 }}
                      tickFormatter={(v) =>
                        chartMetric === "revenue" && v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                      }
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload?.length) return null
                        const row = payload[0].payload
                        return (
                          <div className="rounded-2xl bg-[#2D241E] text-white px-3.5 py-2.5 shadow-xl text-xs space-y-1">
                            <p className="font-bold text-[#E8DFC9]">{label}</p>
                            <p className="font-semibold">
                              Revenus : {formatFCFA(row.revenue)}
                            </p>
                            <p className="text-white/75">
                              Commandes : {row.orders}
                            </p>
                          </div>
                        )
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey={chartMetric}
                      stroke="#8C6542"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#moomelRevenue)"
                      animationDuration={700}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Categories Chart */}
        <motion.div variants={itemVariants}>
          <Card className="border-zinc-200/70 shadow-2xs rounded-2xl bg-white overflow-hidden h-full">
            <CardHeader className="p-5 sm:p-6 border-b border-zinc-100">
              <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
                Performance par catégorie
              </CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                Top catégories par chiffre d&apos;affaires.
              </p>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <div className="h-[280px] w-full">
                {performanceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={performanceData}
                      margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
                    >
                      <XAxis type="number" hide />
                      <YAxis
                        dataKey="name"
                        type="category"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#475569", fontWeight: 600 }}
                        width={96}
                      />
                      <Tooltip
                        cursor={{ fill: "#FAF8F5" }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null
                          const item = payload[0].payload
                          return (
                            <div className="rounded-xl bg-[#2D241E] text-white px-3 py-2 shadow-lg text-xs">
                              <p className="font-bold text-[#E8DFC9]">{item.name}</p>
                              <p className="mt-0.5">{formatFCFA(item.value)}</p>
                            </div>
                          )
                        }}
                      />
                      <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={20} animationDuration={700}>
                        {performanceData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    Aucune donnée de catégorie disponible.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Grid: Recent Orders + Ecosystem & Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="border-zinc-200/70 shadow-2xs rounded-2xl bg-white overflow-hidden">
            <CardHeader className="p-5 sm:p-6 pb-4 border-b border-zinc-100 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
                Commandes récentes
              </CardTitle>
              <Button
                asChild
                variant="ghost"
                className="text-xs font-semibold text-[#8C6542] hover:text-[#2D241E] h-8 px-3"
              >
                <Link href="/admin/orders">Tout voir</Link>
              </Button>
            </CardHeader>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-zinc-100">
                    <th className="px-6 py-3 text-[10px] uppercase font-bold tracking-widest text-slate-400">
                      Commande
                    </th>
                    <th className="px-6 py-3 text-[10px] uppercase font-bold tracking-widest text-slate-400">
                      Client
                    </th>
                    <th className="px-6 py-3 text-[10px] uppercase font-bold tracking-widest text-slate-400">
                      Date
                    </th>
                    <th className="px-6 py-3 text-[10px] uppercase font-bold tracking-widest text-slate-400 text-right">
                      Montant
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {(stats.recentOrders || []).map((order: any) => (
                    <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-3.5">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-xs font-bold text-slate-900 hover:text-[#8C6542] uppercase tracking-wider"
                        >
                          #{order.id.slice(0, 8)}
                        </Link>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-full bg-[#F5EFE4] flex items-center justify-center text-[11px] font-bold text-[#8C6542]">
                            {String(order.user || "C").charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs sm:text-[13px] font-semibold text-slate-700">
                            {order.user}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-400 font-medium">
                        {format(new Date(order.createdAt), "d MMM, HH:mm", { locale: fr })}
                      </td>
                      <td className="px-6 py-3.5 text-right text-xs sm:text-[13px] font-bold text-slate-900 whitespace-nowrap">
                        {formatFCFA(order.total)}
                      </td>
                    </tr>
                  ))}
                  {(!stats.recentOrders || stats.recentOrders.length === 0) && (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-slate-400">
                        Aucune commande récente.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>

        {/* Right Summary Stack */}
        <motion.div variants={itemVariants} className="space-y-6">
          <Card className="border-none shadow-sm rounded-2xl bg-[#2D241E] text-white p-6 relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center text-[#D4A574]">
                  <TrendUp className="h-4 w-4" />
                </div>
                <Link
                  href="/admin/products"
                  className="text-[11px] font-semibold text-[#E8DFC9] hover:text-white inline-flex items-center gap-1"
                >
                  <Box className="h-3.5 w-3.5" /> Catalogue
                </Link>
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight">Écosystème Moomel</h3>
                <p className="text-xs text-white/65 leading-relaxed mt-1">
                  {stats.totalUsers} utilisateurs inscrits et {stats.totalShops} boutiques partenaires.
                </p>
              </div>
              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-3xl font-bold tracking-tight text-white">
                  {stats.totalProducts}
                </span>
                <span className="text-[10px] font-bold uppercase text-[#E8DFC9]/70 tracking-widest">
                  Soins au catalogue
                </span>
              </div>
            </div>
          </Card>

          <Card className="border-zinc-200/70 shadow-2xs rounded-2xl bg-white p-6">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">
              État du système
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-2xl font-bold text-slate-900 tracking-tight">100%</span>
                <span className="text-[10px] font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Opérationnel
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full bg-[#8C6542] rounded-full"
                />
              </div>
              <p className="text-xs text-slate-400">
                Base de données PostgreSQL &amp; médias synchronisés.
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
