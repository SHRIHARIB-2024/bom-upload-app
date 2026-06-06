using bom from '../db/schema';

service BomService {
  entity Materials  as projection on bom.Materials;
  entity Components as projection on bom.Components;

  action uploadBom(items : many {
    material  : String;
    component : String;
    quantity  : Decimal(10,3);
    uom       : String;
  }) returns String;
}