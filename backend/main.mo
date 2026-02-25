import Text "mo:core/Text";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Array "mo:core/Array";

actor {
  type SheetId = Nat;

  type StockSheet = {
    id : SheetId;
    name : Text;
    widthMm : Float;
    heightMm : Float;
    quantity : Nat;
  };

  module StockSheet {
    public func compare(s1 : StockSheet, s2 : StockSheet) : Order.Order {
      Nat.compare(s1.id, s2.id);
    };
  };

  type CutRequirement = {
    id : Nat;
    name : Text;
    stockSheetId : SheetId;
    requiredWidthMm : Float;
    requiredHeightMm : Float;
    quantity : Nat;
  };

  module CutRequirement {
    public func compare(c1 : CutRequirement, c2 : CutRequirement) : Order.Order {
      Nat.compare(c1.id, c2.id);
    };
  };

  type CalculationResult = {
    totalSheetArea : Float;
    totalCutsArea : Float;
    wastedArea : Float;
    wastePercentage : Float;
  };

  let stockSheetMap = Map.empty<SheetId, StockSheet>();
  let cutRequirementMap = Map.empty<Nat, CutRequirement>();

  var nextStockSheetId = 1;
  var nextCutRequirementId = 1;

  public shared ({ caller }) func addStockSheet(name : Text, widthMm : Float, heightMm : Float, quantity : Nat) : async SheetId {
    let currentId = nextStockSheetId;
    nextStockSheetId += 1;

    let stockSheet : StockSheet = {
      id = currentId;
      name;
      widthMm;
      heightMm;
      quantity;
    };

    stockSheetMap.add(currentId, stockSheet);
    currentId;
  };

  public query ({ caller }) func listStockSheets() : async [StockSheet] {
    stockSheetMap.values().toArray().sort();
  };

  public shared ({ caller }) func updateStockSheet(id : SheetId, name : Text, widthMm : Float, heightMm : Float, quantity : Nat) : async () {
    switch (stockSheetMap.get(id)) {
      case (null) { Runtime.trap("Stock sheet not found") };
      case (?existing) {
        let updated : StockSheet = {
          existing with
          name;
          widthMm;
          heightMm;
          quantity;
        };
        stockSheetMap.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteStockSheet(id : SheetId) : async () {
    if (not stockSheetMap.containsKey(id)) {
      Runtime.trap("Stock sheet not found");
    };
    stockSheetMap.remove(id);
  };

  public shared ({ caller }) func addCutRequirement(name : Text, stockSheetId : SheetId, requiredWidthMm : Float, requiredHeightMm : Float, quantity : Nat) : async Nat {
    if (not stockSheetMap.containsKey(stockSheetId)) {
      Runtime.trap("Referenced stock sheet does not exist");
    };

    let currentId = nextCutRequirementId;
    nextCutRequirementId += 1;

    let requirement : CutRequirement = {
      id = currentId;
      name;
      stockSheetId;
      requiredWidthMm;
      requiredHeightMm;
      quantity;
    };

    cutRequirementMap.add(currentId, requirement);
    currentId;
  };

  public query ({ caller }) func listCutRequirementsBySheet(stockSheetId : SheetId) : async [CutRequirement] {
    cutRequirementMap.values().filter(func(cr) { cr.stockSheetId == stockSheetId }).toArray().sort();
  };

  public shared ({ caller }) func updateCutRequirement(id : Nat, name : Text, requiredWidthMm : Float, requiredHeightMm : Float, quantity : Nat) : async () {
    switch (cutRequirementMap.get(id)) {
      case (null) { Runtime.trap("Cut requirement not found") };
      case (?existing) {
        let updated : CutRequirement = {
          existing with
          name;
          requiredWidthMm;
          requiredHeightMm;
          quantity;
        };
        cutRequirementMap.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteCutRequirement(id : Nat) : async () {
    if (not cutRequirementMap.containsKey(id)) {
      Runtime.trap("Cut requirement not found");
    };
    cutRequirementMap.remove(id);
  };

  public query ({ caller }) func calculateWaste(stockSheetId : SheetId) : async CalculationResult {
    let stockSheet = switch (stockSheetMap.get(stockSheetId)) {
      case (null) { Runtime.trap("Stock sheet not found") };
      case (?sheet) { sheet };
    };

    let totalSheetArea = stockSheet.widthMm * stockSheet.heightMm * stockSheet.quantity.toFloat();
    let totalCutsArea = cutRequirementMap.values().foldLeft(
      0.0,
      func(acc, req) {
        if (req.stockSheetId == stockSheetId) {
          acc + (req.requiredWidthMm * req.requiredHeightMm * req.quantity.toFloat());
        } else { acc };
      },
    );

    let wastedArea = totalSheetArea - totalCutsArea;
    let wastePercentage = if (totalSheetArea > 0.0) {
      (wastedArea / totalSheetArea) * 100.0;
    } else { 0.0 };

    {
      totalSheetArea;
      totalCutsArea;
      wastedArea;
      wastePercentage;
    };
  };
};
