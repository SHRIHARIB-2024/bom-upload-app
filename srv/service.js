const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {

  const { Components } = this.entities;

  this.on('uploadBom', async (req) => {

    const items = req.data.items;
    const now = new Date();

    const entries = items.map(item => ({
      ID: cds.utils.uuid(),
      material: item.material,
      component: item.component,
      quantity: item.quantity,
      uom: item.uom,
      createdAt: now
    }));

    await INSERT.into(Components).entries(entries);

    return `${entries.length} components uploaded successfully`;
  });

});