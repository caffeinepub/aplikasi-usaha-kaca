import { useState } from 'react';
import {
    useListStockSheets,
    useListCutRequirements,
    useAddCutRequirement,
    useUpdateCutRequirement,
    useDeleteCutRequirement,
} from '../hooks/useQueries';
import type { CutRequirement, SheetId } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2, Scissors, Check, X, Loader2, Info } from 'lucide-react';
import { toast } from 'sonner';

interface FormState {
    name: string;
    widthMm: string;
    heightMm: string;
    quantity: string;
}

const emptyForm: FormState = { name: '', widthMm: '', heightMm: '', quantity: '1' };

function validateForm(form: FormState): string | null {
    if (!form.name.trim()) return 'Nama potongan wajib diisi';
    const w = parseFloat(form.widthMm);
    const h = parseFloat(form.heightMm);
    const q = parseInt(form.quantity);
    if (isNaN(w) || w <= 0) return 'Lebar harus lebih dari 0 mm';
    if (isNaN(h) || h <= 0) return 'Tinggi harus lebih dari 0 mm';
    if (isNaN(q) || q <= 0) return 'Jumlah harus lebih dari 0';
    return null;
}

export function CutRequirements() {
    const { data: sheets = [], isLoading: sheetsLoading } = useListStockSheets();
    const [selectedSheetId, setSelectedSheetId] = useState<SheetId | null>(null);

    const { data: cuts = [], isLoading: cutsLoading } = useListCutRequirements(selectedSheetId);
    const addMutation = useAddCutRequirement();
    const updateMutation = useUpdateCutRequirement();
    const deleteMutation = useDeleteCutRequirement();

    const [form, setForm] = useState<FormState>(emptyForm);
    const [editingId, setEditingId] = useState<bigint | null>(null);
    const [editForm, setEditForm] = useState<FormState>(emptyForm);

    const selectedSheet = sheets.find(s => s.id === selectedSheetId);

    const totalRequiredArea = cuts.reduce(
        (sum, c) => sum + c.requiredWidthMm * c.requiredHeightMm * Number(c.quantity),
        0
    );

    const handleAdd = async () => {
        if (!selectedSheetId) { toast.error('Pilih kaca bahan terlebih dahulu'); return; }
        const err = validateForm(form);
        if (err) { toast.error(err); return; }
        try {
            await addMutation.mutateAsync({
                name: form.name.trim(),
                stockSheetId: selectedSheetId,
                requiredWidthMm: parseFloat(form.widthMm),
                requiredHeightMm: parseFloat(form.heightMm),
                quantity: BigInt(parseInt(form.quantity)),
            });
            setForm(emptyForm);
            toast.success('Kebutuhan potong berhasil ditambahkan');
        } catch {
            toast.error('Gagal menambahkan kebutuhan potong');
        }
    };

    const startEdit = (cut: CutRequirement) => {
        setEditingId(cut.id);
        setEditForm({
            name: cut.name,
            widthMm: cut.requiredWidthMm.toString(),
            heightMm: cut.requiredHeightMm.toString(),
            quantity: cut.quantity.toString(),
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm(emptyForm);
    };

    const handleUpdate = async (cut: CutRequirement) => {
        const err = validateForm(editForm);
        if (err) { toast.error(err); return; }
        try {
            await updateMutation.mutateAsync({
                id: cut.id,
                stockSheetId: cut.stockSheetId,
                name: editForm.name.trim(),
                requiredWidthMm: parseFloat(editForm.widthMm),
                requiredHeightMm: parseFloat(editForm.heightMm),
                quantity: BigInt(parseInt(editForm.quantity)),
            });
            setEditingId(null);
            toast.success('Kebutuhan potong berhasil diperbarui');
        } catch {
            toast.error('Gagal memperbarui kebutuhan potong');
        }
    };

    const handleDelete = async (cut: CutRequirement) => {
        try {
            await deleteMutation.mutateAsync({ id: cut.id, stockSheetId: cut.stockSheetId });
            toast.success('Kebutuhan potong berhasil dihapus');
        } catch {
            toast.error('Gagal menghapus kebutuhan potong');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Sheet Selector */}
            <Card className="shadow-card">
                <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Scissors className="w-4 h-4 text-primary" />
                        Pilih Kaca Bahan
                    </CardTitle>
                    <CardDescription>
                        Pilih kaca bahan untuk mengelola kebutuhan potongannya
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
                    {/* Add Cut Form */}
                    <Card className="shadow-card">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-base">Tambah Kebutuhan Potong</CardTitle>
                            <CardDescription>
                                Untuk kaca: <strong>{selectedSheet?.name}</strong> ({selectedSheet?.widthMm}×{selectedSheet?.heightMm} mm)
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium">Nama Potongan</Label>
                                    <Input
                                        placeholder="cth: Pintu Kamar"
                                        value={form.name}
                                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                        className="h-9"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium">Lebar (mm)</Label>
                                    <Input
                                        type="number"
                                        placeholder="cth: 800"
                                        min="1"
                                        value={form.widthMm}
                                        onChange={e => setForm(f => ({ ...f, widthMm: e.target.value }))}
                                        className="h-9 font-mono"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium">Tinggi (mm)</Label>
                                    <Input
                                        type="number"
                                        placeholder="cth: 1200"
                                        min="1"
                                        value={form.heightMm}
                                        onChange={e => setForm(f => ({ ...f, heightMm: e.target.value }))}
                                        className="h-9 font-mono"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium">Jumlah (pcs)</Label>
                                    <Input
                                        type="number"
                                        placeholder="1"
                                        min="1"
                                        value={form.quantity}
                                        onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                                        className="h-9 font-mono"
                                    />
                                </div>
                            </div>
                            <div className="mt-4 flex justify-end">
                                <Button
                                    onClick={handleAdd}
                                    disabled={addMutation.isPending}
                                    className="gap-2"
                                >
                                    {addMutation.isPending ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Plus className="w-4 h-4" />
                                    )}
                                    Tambah Potongan
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Cut List */}
                    <Card className="shadow-card">
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base">Daftar Kebutuhan Potong</CardTitle>
                                <Badge variant="secondary" className="font-mono text-xs">
                                    {cuts.length} item
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            {cutsLoading ? (
                                <div className="p-6 space-y-3">
                                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                                </div>
                            ) : cuts.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <Scissors className="w-10 h-10 text-muted-foreground/30 mb-3" />
                                    <p className="text-sm text-muted-foreground">Belum ada kebutuhan potong</p>
                                    <p className="text-xs text-muted-foreground/60 mt-1">Tambahkan kebutuhan potong di atas</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="text-xs font-semibold uppercase tracking-wide">Nama</TableHead>
                                                <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">Lebar (mm)</TableHead>
                                                <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">Tinggi (mm)</TableHead>
                                                <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">Jumlah</TableHead>
                                                <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">Luas</TableHead>
                                                <TableHead className="text-xs font-semibold uppercase tracking-wide text-center w-28">Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {cuts.map(cut => (
                                                <TableRow key={cut.id.toString()} className="group">
                                                    {editingId === cut.id ? (
                                                        <>
                                                            <TableCell>
                                                                <Input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} className="h-8 text-sm" />
                                                            </TableCell>
                                                            <TableCell>
                                                                <Input type="number" value={editForm.widthMm} onChange={e => setEditForm(f => ({ ...f, widthMm: e.target.value }))} className="h-8 text-sm font-mono text-right" />
                                                            </TableCell>
                                                            <TableCell>
                                                                <Input type="number" value={editForm.heightMm} onChange={e => setEditForm(f => ({ ...f, heightMm: e.target.value }))} className="h-8 text-sm font-mono text-right" />
                                                            </TableCell>
                                                            <TableCell>
                                                                <Input type="number" value={editForm.quantity} onChange={e => setEditForm(f => ({ ...f, quantity: e.target.value }))} className="h-8 text-sm font-mono text-right" />
                                                            </TableCell>
                                                            <TableCell className="text-right text-xs text-muted-foreground font-mono">—</TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center justify-center gap-1">
                                                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-green-600 hover:text-green-700 hover:bg-green-50" onClick={() => handleUpdate(cut)} disabled={updateMutation.isPending}>
                                                                        {updateMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                                                                    </Button>
                                                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={cancelEdit}>
                                                                        <X className="w-3.5 h-3.5" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <TableCell className="font-medium text-sm">{cut.name}</TableCell>
                                                            <TableCell className="text-right font-mono text-sm">{cut.requiredWidthMm.toLocaleString('id-ID')}</TableCell>
                                                            <TableCell className="text-right font-mono text-sm">{cut.requiredHeightMm.toLocaleString('id-ID')}</TableCell>
                                                            <TableCell className="text-right font-mono text-sm">{cut.quantity.toString()}</TableCell>
                                                            <TableCell className="text-right font-mono text-xs text-muted-foreground">
                                                                {(cut.requiredWidthMm * cut.requiredHeightMm * Number(cut.quantity)).toLocaleString('id-ID')} mm²
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => startEdit(cut)}>
                                                                        <Pencil className="w-3.5 h-3.5" />
                                                                    </Button>
                                                                    <AlertDialog>
                                                                        <AlertDialogTrigger asChild>
                                                                            <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive">
                                                                                <Trash2 className="w-3.5 h-3.5" />
                                                                            </Button>
                                                                        </AlertDialogTrigger>
                                                                        <AlertDialogContent>
                                                                            <AlertDialogHeader>
                                                                                <AlertDialogTitle>Hapus Kebutuhan Potong?</AlertDialogTitle>
                                                                                <AlertDialogDescription>
                                                                                    Potongan <strong>"{cut.name}"</strong> akan dihapus permanen.
                                                                                </AlertDialogDescription>
                                                                            </AlertDialogHeader>
                                                                            <AlertDialogFooter>
                                                                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                                                                <AlertDialogAction onClick={() => handleDelete(cut)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                                                                    Hapus
                                                                                </AlertDialogAction>
                                                                            </AlertDialogFooter>
                                                                        </AlertDialogContent>
                                                                    </AlertDialog>
                                                                </div>
                                                            </TableCell>
                                                        </>
                                                    )}
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                        <TableFooter>
                                            <TableRow>
                                                <TableCell colSpan={4} className="font-semibold text-sm">Total Luas Kebutuhan</TableCell>
                                                <TableCell className="text-right font-mono text-sm font-semibold">
                                                    {totalRequiredArea.toLocaleString('id-ID')} mm²
                                                </TableCell>
                                                <TableCell />
                                            </TableRow>
                                        </TableFooter>
                                    </Table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
