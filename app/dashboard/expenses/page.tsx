import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import ExpensesManagerView from "@/src/components/expenses/ExpensesManagerView";

export default async function ExpensesPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;

  const rawExpenses = await prisma.expense.findMany({
    where: { businessId: business.id },
    orderBy: { date: "desc" },
    take: 100,
  });

  const expenses = rawExpenses.map((e) => ({
    id: e.id,
    category: e.category,
    amount: Number(e.amount),
    description: e.description,
    date: e.date.toISOString(),
  }));

  return (
    <ExpensesManagerView
      expenses={expenses}
      currency={business.currency}
    />
  );
}
