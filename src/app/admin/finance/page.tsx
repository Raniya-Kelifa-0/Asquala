
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, Receipt, TrendingUp, PlusCircle } from "lucide-react";

export default function FinancePage() {
  const stats = [
    { title: "Total Fees Collected", value: "ETB 1,250,000", icon: DollarSign, description: "Current Academic Year" },
    { title: "Total Pending Fees", value: "ETB 75,000", icon: Receipt, description: "Across 15 students" },
    { title: "Total Overdue Fees", value: "ETB 25,000", icon: TrendingUp, description: "Older than 30 days" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Finance & Fee Management</h1>
          <p className="text-muted-foreground">
            Oversee all financial activities and fee collections.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Fee Structure
            </Button>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Record Payment
            </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Fee Collection by Grade</CardTitle>
                <CardDescription>A breakdown of fee status for each grade level.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-sm">Chart component to be added here.</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>A log of the latest payments recorded.</CardDescription>
            </CardHeader>
            <CardContent>
                 <p className="text-muted-foreground text-sm">No recent transactions to display.</p>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
