import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";
import { Download, Wrench } from "lucide-react";
import { format } from "date-fns";
import { TOOLS, BUSINESS_TYPES, CURRENT_TOOLS, labelOf } from "@/lib/tool-options";

interface ToolRequest {
  id: string;
  email: string;
  tools: string[];
  business_type: string;
  current_tools: string[];
  pain_point: string | null;
  created_at: string;
}

// Counts how many requests mention each id, most frequent first.
function tally(rows: ToolRequest[], pick: (r: ToolRequest) => string[]) {
  const counts = new Map<string, number>();
  for (const r of rows) for (const id of new Set(pick(r))) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function Ranking({ title, items }: { title: string; items: [string, string, number][] }) {
  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No data yet</p>
        ) : (
          <ul className="space-y-1.5">
            {items.map(([id, label, n]) => (
              <li key={id} className="flex items-center justify-between text-sm">
                <span>{label}</span>
                <Badge variant="secondary">{n}</Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function AdminToolRequests() {
  const { toast } = useToast();

  const { data: rows, isLoading } = useQuery({
    queryKey: ["admin-tool-requests"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("tool_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ToolRequest[];
    },
  });

  const handleExport = () => {
    if (!rows || rows.length === 0) {
      toast({ title: "No data to export", variant: "destructive" });
      return;
    }
    const csv = [
      ["Date", "Email", "Tools wanted", "Business", "Tools used today", "Task to remove"],
      ...rows.map((r) => [
        format(new Date(r.created_at), "yyyy-MM-dd HH:mm"),
        r.email,
        r.tools.map((t) => labelOf(TOOLS, t)).join("; "),
        labelOf(BUSINESS_TYPES, r.business_type),
        r.current_tools.map((t) => labelOf(CURRENT_TOOLS, t)).join("; "),
        r.pain_point ?? "",
      ]),
    ]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = window.URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `tool-requests-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast({ title: "Exported successfully" });
  };

  if (isLoading) return <LoadingSpinner size="lg" text="Loading tool requests..." />;

  const all = rows ?? [];
  const toolRank = tally(all, (r) => r.tools).map(([id, n]) => [id, labelOf(TOOLS, id), n] as [string, string, number]);
  const bizRank = tally(all, (r) => [r.business_type]).map(([id, n]) => [id, labelOf(BUSINESS_TYPES, id), n] as [string, string, number]);
  const usedRank = tally(all, (r) => r.current_tools).map(([id, n]) => [id, labelOf(CURRENT_TOOLS, id), n] as [string, string, number]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Ranking title="Tools requested" items={toolRank} />
        <Ranking title="Type of business" items={bizRank} />
        <Ranking title="Tools they use today" items={usedRank.slice(0, 8)} />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <CardTitle className="flex items-center gap-2"><Wrench className="w-5 h-5" /> Tool requests</CardTitle>
              <CardDescription>Answers from the public /tools page: {all.length} total</CardDescription>
            </div>
            <Button onClick={handleExport} variant="outline">
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {all.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Wrench className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No requests yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Wants</TableHead>
                  <TableHead>Business</TableHead>
                  <TableHead>Uses today</TableHead>
                  <TableHead>Task to remove</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {all.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="text-muted-foreground whitespace-nowrap">{format(new Date(r.created_at), "MMM d, yyyy")}</TableCell>
                    <TableCell>{r.email}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {r.tools.map((t) => <Badge key={t} variant="secondary">{labelOf(TOOLS, t)}</Badge>)}
                      </div>
                    </TableCell>
                    <TableCell>{labelOf(BUSINESS_TYPES, r.business_type)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {r.current_tools.length ? r.current_tools.map((t) => labelOf(CURRENT_TOOLS, t)).join(", ") : "—"}
                    </TableCell>
                    <TableCell className="max-w-xs text-sm">{r.pain_point || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
