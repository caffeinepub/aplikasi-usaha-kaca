import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CutRequirement {
    id: bigint;
    requiredWidthMm: number;
    stockSheetId: SheetId;
    name: string;
    quantity: bigint;
    requiredHeightMm: number;
}
export interface CalculationResult {
    totalCutsArea: number;
    totalSheetArea: number;
    wastePercentage: number;
    wastedArea: number;
}
export interface StockSheet {
    id: SheetId;
    widthMm: number;
    heightMm: number;
    name: string;
    quantity: bigint;
}
export type SheetId = bigint;
export interface backendInterface {
    addCutRequirement(name: string, stockSheetId: SheetId, requiredWidthMm: number, requiredHeightMm: number, quantity: bigint): Promise<bigint>;
    addStockSheet(name: string, widthMm: number, heightMm: number, quantity: bigint): Promise<SheetId>;
    calculateWaste(stockSheetId: SheetId): Promise<CalculationResult>;
    deleteCutRequirement(id: bigint): Promise<void>;
    deleteStockSheet(id: SheetId): Promise<void>;
    listCutRequirementsBySheet(stockSheetId: SheetId): Promise<Array<CutRequirement>>;
    listStockSheets(): Promise<Array<StockSheet>>;
    updateCutRequirement(id: bigint, name: string, requiredWidthMm: number, requiredHeightMm: number, quantity: bigint): Promise<void>;
    updateStockSheet(id: SheetId, name: string, widthMm: number, heightMm: number, quantity: bigint): Promise<void>;
}
