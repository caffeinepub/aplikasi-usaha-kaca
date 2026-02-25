import { useState } from 'react';
import { useListStockSheets, useAddStockSheet, useUpdateStockSheet, useDeleteStockSheet } from '../hooks/useQueries';
import type { StockSheet } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2, Layers, Check, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface FormState {
    name: string;
    widthMm: string;
    heightMm: string;
    quantity: string;
}

const emptyForm: FormState = { name: '', widthMm: '', heightMm: '', quantity: '1' };

function validateForm(form: FormState): string | null {
    if (!form.name.trim()) return 'Nama kaca wajib diisi';
    const w = parseFloat(form.widthMm);
    const h = parseFloat(form.heightMm);
    const q = parseInt(form.quantity);
    if (isNaN(w) || w <= 0) return 'Lebar harus lebih dari 0 mm';
    if (isNaN(h) || h <= 0) return 'Tinggi harus lebih dari 0 mm';
    if (isNaN(q) || q <= 0) return 'Jumlah harus lebih dari 0';
    return null;
}

export function StockManagement() {
    const { data: sheets = [], isLoading } = useListStockSheets();
    const addMutation = useAddStockSheet();
    const updateMutation = useUpdateStockSheet();
    const deleteMutation = useDeleteStockSheet();

    const [form, setForm] = useState<FormState>(emptyForm);
    const [editingId, setEditingId] = useState<bigint | null>(null);
    const [editForm, setEditForm] = useState<FormState>(emptyForm);

    const handleAdd = async () => {
        const err = validateForm(form);
        if (err) { toast.error(err); return; }
        try {
            await addMutation.mutateAsync({
                name: form.name.trim(),
                widthMm: parseFloat(form.widthMm),
                heightMm: parseFloat(form.heightMm),
                quantity: BigInt(parseInt(form.quantity)),
            });
            setForm(emptyForm);
            toast.success('Stok kaca berhasil ditambahkan');
        } catch {
            toast.error('Gagal menambahkan stok kaca');
        }
    };

    const startEdit = (sheet: StockSheet) => {
        setEditingId(sheet.id);
        setEditForm({
            name: sheet.name,
            widthMm: sheet.widthMm.toString(),
            heightMm: sheet.heightMm.toString(),
            quantity: sheet.quantity.toString(),
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm(emptyForm);
    };

    const handleUpdate = async (id: bigint) => {
        const err = validateForm(editForm);
        if (err) { toast.error(err); return; }
        try {
            await updateMutation.mutateAsync({
                id,
                name: editForm.name.trim(),
                widthMm: parseFloat(editForm.widthMm),
                heightMm: parseFloat(editForm.heightMm),
                quantity: BigInt(parseInt(editForm.quantity)),
            });
            setEditingId(null);
            toast.success('Stok kaca berhasil diperbarui');
        } catch {
            toast.error('Gagal memperbarui stok kaca');
        }
    };

    const handleDelete = async (id: bigint) => {
        try {
            await deleteMutation.mutateAsync(id);
            toast.success('Stok kaca berhasil dihapus');
        } catch {
            toast.error('Gagal menghapus stok kaca');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Add Form */}
            <Card className="shadow-card">
                <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Plus className="w-4 h-4 text-primary" />
                        Tambah Stok Kaca Bahan
                    </CardTitle>
                    <CardDescription>
                        Masukkan dimensi kaca bahan dalam satuan milimeter (mm)
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="name" className="text-xs font-medium">Nama / Label</Label>
                            <Input
                                id="name"
                                placeholder="cth: Kaca 6mm Clear"
                                value={form.name}
                                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                className="h-9"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="width" className="text-xs font-medium">Lebar (mm)</Label>
                            <Input
                                id="width"
                                type="number"
                                placeholder="cth: 2440"
                                min="1"
                                value={form.widthMm}
                                onChange={e => setForm(f => ({ ...f, widthMm: e.target.value }))}
                                className="h-9 font-mono"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="height" className="text-xs font-medium">Tinggi (mm)</Label>
                            <Input
                                id="height"
                                type="number"
                                placeholder="cth: 1830"
                                min="1"
                                value={form.heightMm}
                                onChange={e => setForm(f => ({ ...f, heightMm: e.target.value }))}
                                className="h-9 font-mono"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="qty" className="text-xs font-medium">Jumlah (lembar)</Label>
                            <Input
                                id="qty"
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
                            Tambah Stok
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Stock List */}
            <Card className="shadow-card">
                <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Layers className="w-4 h-4 text-primary" />
                            Daftar Stok Kaca
                        </CardTitle>
                        <Badge variant="secondary" className="font-mono text-xs">
                            {sheets.length} item
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="p-6 space-y-3">
                            {[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                        </div>
                    ) : sheets.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <Layers className="w-10 h-10 text-muted-foreground/30 mb-3" />
                            <p className="text-sm text-muted-foreground">Belum ada stok kaca</p>
                            <p className="text-xs text-muted-foreground/60 mt-1">Tambahkan stok kaca bahan di atas</p>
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
                                        <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">Luas Total</TableHead>
                                        <TableHead className="text-xs font-semibold uppercase tracking-wide text-center w-28">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sheets.map(sheet => (
                                        <TableRow key={sheet.id.toString()} className="group">
                                            {editingId === sheet.id ? (
                                                <>
                                                    <TableCell>
                                                        <Input
                                                            value={editForm.name}
                                                            onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                                                            className="h-8 text-sm"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Input
                                                            type="number"
                                                            value={editForm.widthMm}
                                                            onChange={e => setEditForm(f => ({ ...f, widthMm: e.target.value }))}
                                                            className="h-8 text-sm font-mono text-right"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Input
                                                            type="number"
                                                            value={editForm.heightMm}
                                                            onChange={e => setEditForm(f => ({ ...f, heightMm: e.target.value }))}
                                                            className="h-8 text-sm font-mono text-right"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Input
                                                            type="number"
                                                            value={editForm.quantity}
                                                            onChange={e => setEditForm(f => ({ ...f, quantity: e.target.value }))}
                                                            className="h-8 text-sm font-mono text-right"
                                                        />
                                                    </TableCell>
                                                    <TableCell className="text-right text-xs text-muted-foreground font-mono">—</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center justify-center gap-1">
                                                            <Button
                                                                size="icon"
                                                                variant="ghost"
                                                                className="h-7 w-7 text-green-600 hover:text-green-700 hover:bg-green-50"
                                                                onClick={() => handleUpdate(sheet.id)}
                                                                disabled={updateMutation.isPending}
                                                            >
                                                                {updateMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                                                            </Button>
                                                            <Button
                                                                size="icon"
                                                                variant="ghost"
                                                                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                                                                onClick={cancelEdit}
                                                            >
                                                                <X className="w-3.5 h-3.5" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </>
                                            ) : (
                                                <>
                                                    <TableCell className="font-medium text-sm">{sheet.name}</TableCell>
                                                    <TableCell className="text-right font-mono text-sm">{sheet.widthMm.toLocaleString('id-ID')}</TableCell>
                                                    <TableCell className="text-right font-mono text-sm">{sheet.heightMm.toLocaleString('id-ID')}</TableCell>
                                                    <TableCell className="text-right font-mono text-sm">{sheet.quantity.toString()}</TableCell>
                                                    <TableCell className="text-right font-mono text-xs text-muted-foreground">
                                                        {(sheet.widthMm * sheet.heightMm * Number(sheet.quantity)).toLocaleString('id-ID')} mm²
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Button
                                                                size="icon"
                                                                variant="ghost"
                                                                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                                                                onClick={() => startEdit(sheet)}
                                                            >
                                                                <Pencil className="w-3.5 h-3.5" />
                                                            </Button>
                                                            <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button
                                                                        size="icon"
                                                                        variant="ghost"
                                                                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                                                    >
                                                                        <Trash2 className="w-3.5 h-3.5" />
                                                                    </Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>Hapus Stok Kaca?</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            Stok kaca <strong>"{sheet.name}"</strong> dan semua kebutuhan potong terkait akan dihapus permanen.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                                                        <AlertDialogAction
                                                                            onClick={() => handleDelete(sheet.id)}
                                                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                                        >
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
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
