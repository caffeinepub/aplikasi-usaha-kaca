import { useState } from 'react';
import { useListStockSheets, useListCutRequirements } from '../hooks/useQueries';
import type { SheetId } from '../backend';
import { CuttingDiagram } from '../components/CuttingDiagram';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { LayoutGrid, Info } from 'lucide-react';

export function CuttingLayout() {
    const { data: sheets = [], isLoading: sheetsLoading } = useListStockSheets();
    const [selectedSheetId, setSelectedSheetId] = useState<SheetId | null>(null);
    const { data: cuts = [], isLoading: cutsLoading } = useListCutRequirements(selectedSheetId);

    const selectedSheet = sheets.find(s => s.id === selectedSheetId);

    return (
        <div className="space-y-6 animate-fade-in">
            <Card className="shadow-card">
                <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <LayoutGrid className="w-4 h-4 text-primary" />
                        Visualisasi Layout Pemotongan
                    </CardTitle>
                    <CardDescription>
                        Diagram 2D penempatan potongan kaca pada kaca bahan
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
                                            {s.widthMm}×{s.heightMm} mm
                                        </span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </CardContent>
            </Card>

            {selectedSheetId && selectedSheet && (
                <Card className="shadow-card">
                    <CardHeader className="pb-4">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                            <div>
                                <CardTitle className="text-base">{selectedSheet.name}</CardTitle>
                                <CardDescription className="font-mono text-xs mt-0.5">
                                    {selectedSheet.widthMm} × {selectedSheet.heightMm} mm
                                    {' · '}{selectedSheet.quantity.toString()} lembar
                                    {' · '}{cuts.length} jenis potongan
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {cutsLoading ? (
                            <Skeleton className="h-96 w-full" />
                        ) : cuts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center bg-muted/30 rounded-lg border border-dashed border-border">
                                <LayoutGrid className="w-12 h-12 text-muted-foreground/30 mb-3" />
                                <p className="text-sm text-muted-foreground">Belum ada kebutuhan potong</p>
                                <p className="text-xs text-muted-foreground/60 mt-1">
                                    Tambahkan kebutuhan potong di halaman Kebutuhan Potong
                                </p>
                            </div>
                        ) : (
                            <div className="w-full">
                                <CuttingDiagram
                                    stockSheet={selectedSheet}
                                    cutRequirements={cuts}
                                    width={Math.min(800, typeof window !== 'undefined' ? window.innerWidth - 120 : 700)}
                                    height={480}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
