"use client"

import * as React from "react"
import { Pie, PieChart, ResponsiveContainer } from "recharts"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartConfig = {
  total: {
    label: "Total",
  },
  Divertissement: {
    label: "Divertissement",
    color: "hsl(var(--chart-1))",
  },
  Travail: {
    label: "Travail",
    color: "hsl(var(--chart-2))",
  },
  Personnel: {
    label: "Personnel",
    color: "hsl(var(--chart-3))",
  },
  Autre: {
    label: "Autre",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig

type CategoryChartProps = {
  data: { name: string; total: number }[];
};

export function CategoryChart({ data }: CategoryChartProps) {
  const chartData = data.map(item => ({...item, fill: `var(--color-${item.name})`}));

  return (
    <Card className="flex flex-col shadow-lg">
      <CardHeader>
        <CardTitle>Répartition par catégorie</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent 
                    hideLabel
                    formatter={(value) => value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                />}
              />
              <Pie
                data={chartData}
                dataKey="total"
                nameKey="name"
                innerRadius={60}
                strokeWidth={5}
              />
              <ChartLegend
                content={<ChartLegendContent nameKey="name" />}
                className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
