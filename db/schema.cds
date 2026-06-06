namespace bom;

entity Materials {
  key ID        : UUID;
      material  : String;
      plant     : String;
      bomUsage  : String;
      altBom    : String;
      createdAt : Timestamp;
}

entity Components {
  key ID         : UUID;
      material   : String;
      component  : String;
      quantity   : Decimal(10,3);
      uom        : String;
      createdAt  : Timestamp;
}