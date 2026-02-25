import { useState } from 'react';
import { useListStockSheets, useCalculateWaste, useListCutRequirements, getWasteBadgeColor, formatArea } from '../hooks/useQueries';
import type { SheetId } from '../backend';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Calculator, AlertTriangle, TrendingDown, Square, Scissors, Info } from 'lucide-react';

function WasteBadge({ percentage }: { percentage: number }) {
    const color = getWasteBadgeColor(percentage);
    const colorMap = {
        green: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800',
        yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800',
        red: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
    };
    const labelMap = {
        green: 'Efisien',
        yellow: 'Sedang',
        red: 'Boros',
    };
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border ${colorMap[color]}`}>
            <span className={`w-2 h-2 rounded-full ${color === 'green' ? 'bg-green-500' : color === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'}`} />
            {percentage.toFixed(1)}% — {labelMap[color]}
        </span>
    );
}

function StatCard({ icon: Icon, label, value, sub, accent }: {
    icon: React.ElementType;
    label: string;
    value: string;
    sub?: string;
    accent?: 'blue' | 'green' | 'orange' | 'red';
}) {
    const accentMap = {
        blue: 'text-blue-500',
        green: 'text-green-500',
        orange: 'text-orange-500',
        red: 'text-red-500',
    };
    return (
        <Card className="shadow-card">
            <CardContent className="pt-5 pb-5">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">{label}</p>
                        <p className="text-xl font-bold font-mono text-foreground leading-tight">{value}</p>
                        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
                    </div>
                    <div className={`p-2 rounded-lg bg-muted/60 ${accent ? accentMap[accent] : 'text-muted-foreground'}`}>
                        <Icon className="w-5 h-5" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export function WasteCalculator() {
    const { data: sheets = [], isLoading: sheetsLoading } = useListStockSheets();
    const [selectedSheetId, setSelectedSheetId] = useState<SheetId | null>(null);

    const { data: result, isLoading: calcLoading } = useCalculateWaste(selectedSheetId);
    const { data: cuts = [] } = useListCutRequirements(selectedSheetId);

    const selectedSheet = sheets.find(s => s.id === selectedSheetId);
    const isOverCut = result ? result.totalCutsArea > result.totalSheetArea : false;
    const usedPercent = result && result.totalSheetArea > 0
        ? Math.min(100, (result.totalCutsArea / result.totalSheetArea) * 100)
        : 0;

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Sheet Selector */}
            <Card className="shadow-card">
                <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Calculator className="w-4 h-4 text-primary" />
                        Kalkulator Waste Kaca
                    </CardTitle>
                    <CardDescription>
                        Pilih kaca bahan untuk menghitung persentase sisa (waste)
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {sheetsLoading ? (
                        <Skeleton className="h-9 w-full max-w-xs" />
                    ) : sheets.length === 0 ? (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-4 py-3">
                            <Info className="w-4 h-4 flex-shrink-0" />
                            Belum ada stok kaca. Tambahkan di halaman Stok Kaca terlebih dahulu.
                        </div>
                    ) : (
                        <Select
                            value={selectedSheetId?.toString() ?? ''}
                            onValueChange={val => setSelectedSheetId(BigInt(val))}
                        >
                            <SelectTrigger className="w-full max-w-sm h-9">
                                <SelectValue placeholder="Pilih kaca bahan..." />
                            </SelectTrigger>
                            <SelectContent>
                                {sheets.map(s => (
                                    <SelectItem key={s.id.toString()} value={s.id.toString()}>
                                        <span className="font-medium">{s.name}</span>
                                        <span className="text-muted-foreground ml-2 text-xs font-mono">
                                            {s.widthMm}×{s.heightMm} mm × {s.quantity.toString()} lbr
                                        </span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </CardContent>
            </Card>

            {selectedSheetId && (
                <>
                    {/* Over-cut warning */}
                    {isOverCut && (
                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Peringatan: Over-Cut!</AlertTitle>
                            <AlertDescription>
                                Total luas kebutuhan potong melebihi luas kaca bahan yang tersedia.
                                Kurangi kebutuhan potong atau tambah stok kaca.
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Stats Grid */}
                    {calcLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28" />)}
                        </div>
                    ) : result ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <StatCard
                                icon={Square}
                                label="Luas Bahan Total"
                                value={formatArea(result.totalSheetArea)}
                                sub={`${Number(selectedSheet?.quantity ?? 1)} lembar × ${selectedSheet?.widthMm}×${selectedSheet?.heightMm} mm`}
                                accent="blue"
                            />
                            <StatCard
                                icon={Scissors}
                                label="Luas Terpakai"
                                value={formatArea(result.totalCutsArea)}
                                sub={`${cuts.length} jenis potongan`}
                                accent="green"
                            />
                            <StatCard
                                icon={TrendingDown}
                                label="Luas Sisa (Waste)"
                                value={formatArea(Math.max(0, result.wastedArea))}
                                sub={isOverCut ? '⚠ Melebihi bahan' : undefined}
                                accent={isOverCut ? 'red' : 'orange'}
                            />
                            <Card className="shadow-card">
                                <CardContent className="pt-5 pb-5">
                                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-2">Persentase Waste</p>
                                    <WasteBadge percentage={Math.max(0, result.wastePercentage)} />
                                    <div className="mt-3 space-y-1">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Terpakai</span>
                                            <span className="font-mono">{usedPercent.toFixed(1)}%</span>
                                        </div>
                                        <Progress value={usedPercent} className="h-2" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    ) : null}

                    {/* Detail breakdown */}
                    {result && cuts.length > 0 && (
                        <Card className="shadow-card">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">Rincian Perhitungan</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between py-2 border-b border-border">
                                        <span className="text-sm text-muted-foreground">Luas Bahan ({selectedSheet?.name})</span>
                                        <span className="font-mono text-sm font-medium">{formatArea(result.totalSheetArea)}</span>
                                    </div>
                                    {cuts.map((cut, i) => (
                                        <div key={cut.id.toString()} className="flex items-center justify-between py-1.5">
                                            <div className="flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#f97316','#84cc16'][i % 8] }} />
                                                <span className="text-sm">{cut.name}</span>
                                                <span className="text-xs text-muted-foreground font-mono">
                                                    {cut.requiredWidthMm}×{cut.requiredHeightMm} mm × {cut.quantity.toString()}
                                                </span>
                                            </div>
                                            <span className="font-mono text-sm text-muted-foreground">
                                                {formatArea(cut.requiredWidthMm * cut.requiredHeightMm * Number(cut.quantity))}
                                            </span>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between py-2 border-t border-border mt-2">
                                        <span className="text-sm font-semibold">Total Kebutuhan</span>
                                        <span className="font-mono text-sm font-semibold">{formatArea(result.totalCutsArea)}</span>
                                    </div>
                                    <div className="flex items-center justify-between py-2 bg-muted/40 rounded-lg px-3">
                                        <span className="text-sm font-semibold">Sisa / Waste</span>
                                        <span className={`font-mono text-sm font-bold ${isOverCut ? 'text-destructive' : 'text-orange-500'}`}>
                                            {isOverCut ? '−' : ''}{formatArea(Math.abs(result.wastedArea))}
                                            {' '}({Math.abs(result.wastePercentage).toFixed(1)}%)
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </>
            )}
        </div>
    );
}
