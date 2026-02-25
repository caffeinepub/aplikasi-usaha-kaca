import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { StockSheet, CutRequirement, CalculationResult, SheetId } from '../backend';

// ─── Stock Sheets ────────────────────────────────────────────────────────────

export function useListStockSheets() {
    const { actor, isFetching } = useActor();
    return useQuery<StockSheet[]>({
        queryKey: ['stockSheets'],
        queryFn: async () => {
            if (!actor) return [];
            return actor.listStockSheets();
        },
        enabled: !!actor && !isFetching,
    });
}

export function useAddStockSheet() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (params: { name: string; widthMm: number; heightMm: number; quantity: bigint }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.addStockSheet(params.name, params.widthMm, params.heightMm, params.quantity);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['stockSheets'] });
        },
    });
}

export function useUpdateStockSheet() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (params: { id: SheetId; name: string; widthMm: number; heightMm: number; quantity: bigint }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.updateStockSheet(params.id, params.name, params.widthMm, params.heightMm, params.quantity);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['stockSheets'] });
            queryClient.invalidateQueries({ queryKey: ['waste'] });
        },
    });
}

export function useDeleteStockSheet() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: SheetId) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.deleteStockSheet(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['stockSheets'] });
            queryClient.invalidateQueries({ queryKey: ['cutRequirements'] });
            queryClient.invalidateQueries({ queryKey: ['waste'] });
        },
    });
}

// ─── Cut Requirements ─────────────────────────────────────────────────────────

export function useListCutRequirements(stockSheetId: SheetId | null) {
    const { actor, isFetching } = useActor();
    return useQuery<CutRequirement[]>({
        queryKey: ['cutRequirements', stockSheetId?.toString()],
        queryFn: async () => {
            if (!actor || stockSheetId === null) return [];
            return actor.listCutRequirementsBySheet(stockSheetId);
        },
        enabled: !!actor && !isFetching && stockSheetId !== null,
    });
}

export function useAddCutRequirement() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (params: {
            name: string;
            stockSheetId: SheetId;
            requiredWidthMm: number;
            requiredHeightMm: number;
            quantity: bigint;
        }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.addCutRequirement(
                params.name,
                params.stockSheetId,
                params.requiredWidthMm,
                params.requiredHeightMm,
                params.quantity
            );
        },
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['cutRequirements', variables.stockSheetId.toString()] });
            queryClient.invalidateQueries({ queryKey: ['waste', variables.stockSheetId.toString()] });
        },
    });
}

export function useUpdateCutRequirement() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (params: {
            id: bigint;
            stockSheetId: SheetId;
            name: string;
            requiredWidthMm: number;
            requiredHeightMm: number;
            quantity: bigint;
        }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.updateCutRequirement(
                params.id,
                params.name,
                params.requiredWidthMm,
                params.requiredHeightMm,
                params.quantity
            );
        },
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['cutRequirements', variables.stockSheetId.toString()] });
            queryClient.invalidateQueries({ queryKey: ['waste', variables.stockSheetId.toString()] });
        },
    });
}

export function useDeleteCutRequirement() {
    const { actor } = useActor();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (params: { id: bigint; stockSheetId: SheetId }) => {
            if (!actor) throw new Error('Actor not ready');
            return actor.deleteCutRequirement(params.id);
        },
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['cutRequirements', variables.stockSheetId.toString()] });
            queryClient.invalidateQueries({ queryKey: ['waste', variables.stockSheetId.toString()] });
        },
    });
}

// ─── Waste Calculation ────────────────────────────────────────────────────────

export function useCalculateWaste(stockSheetId: SheetId | null) {
    const { actor, isFetching } = useActor();
    return useQuery<CalculationResult>({
        queryKey: ['waste', stockSheetId?.toString()],
        queryFn: async () => {
            if (!actor || stockSheetId === null) {
                return { totalSheetArea: 0, totalCutsArea: 0, wastedArea: 0, wastePercentage: 0 };
            }
            return actor.calculateWaste(stockSheetId);
        },
        enabled: !!actor && !isFetching && stockSheetId !== null,
    });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getWasteBadgeColor(percentage: number): 'green' | 'yellow' | 'red' {
    if (percentage < 10) return 'green';
    if (percentage <= 30) return 'yellow';
    return 'red';
}

export function formatArea(areaMm2: number): string {
    if (areaMm2 >= 1_000_000) {
        return `${(areaMm2 / 1_000_000).toFixed(4)} m²`;
    }
    return `${areaMm2.toLocaleString('id-ID')} mm²`;
}
