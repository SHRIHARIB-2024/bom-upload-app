sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, JSONModel, Filter, FilterOperator) {

    return Controller.extend("bomui.controller.App", {

        onUpload: function () {

            console.log("Selected file:", this._file);

            if (!this._file) {
                sap.m.MessageToast.show("Please select a file");
                return;
            }

            const reader = new FileReader();

            reader.onload = async (e) => {

                const text = e.target.result;
                const rows = text.split("\n");

                let items = [];

                const material = this.byId("materialInput").getValue();

                // rows.slice(1).forEach((row) => {
                //     const cols = row.split(",");

                //     if (cols.length >= 3) {
                //         items.push({
                //             material: material,
                //             component: cols[0].trim(),
                //             quantity: parseFloat(cols[1]),
                //             uom: cols[2].trim()
                //         });
                //     }
                // });
                let logData = [];

                rows.slice(1).forEach((row, index) => {
                    const cols = row.split(",");

                    if (cols.length >= 3) {

                        const obj = {
                            material: material,
                            component: cols[0].trim(),
                            quantity: parseFloat(cols[1]),
                            uom: cols[2].trim()
                        };

                        items.push(obj);

                        // 👇 ADD THIS
                        logData.push({
                            itemNo: (index + 1) * 10,
                            component: obj.component,
                            quantity: obj.quantity,
                            uom: obj.uom,
                            status: "SUCCESS",
                            message: "Uploaded successfully"
                        });
                    }
                });

                var oModel = this.getView().getModel();

                fetch("/odata/v4/bom/uploadBom", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        items: items
                    })
                })
                    .then(res => res.json())
                    .then((res) => {

                        console.log("Response:", res);

                        this.byId("messageStrip").setText(res.value || "Upload successful");
                        this.byId("messageStrip").setVisible(true);

                        // ✅ UPDATE LOG TABLE
                        var oLogModel = new sap.ui.model.json.JSONModel(logData);
                        this.getView().setModel(oLogModel, "logModel");

                        // ✅ LOAD COMPONENTS
                        this.loadComponents(material);

                    })
                    .catch((err) => {
                        console.error(err);
                        sap.m.MessageBox.error("Upload failed");
                    });

            };

            reader.readAsText(this._file);
        },

        onFileChange: function (oEvent) {
            var aFiles = oEvent.getParameter("files");

            if (aFiles && aFiles.length > 0) {
                this._file = aFiles[0];
            }
        },

        onClearFile: function () {
            this.byId("fileUploader").clear();
            this._file = null;
        },

        loadComponents: async function (material) {

            try {
                var oModel = this.getView().getModel();

                const oBinding = oModel.bindList("/Components", null, null, null, {
                    $filter: `material eq '${material}'`
                });

                const contexts = await oBinding.requestContexts();

                const data = contexts.map(ctx => ctx.getObject());

                // Set model
                var oJSON = new sap.ui.model.json.JSONModel(data);
                this.getView().setModel(oJSON, "componentsModel");

                // Update count
                this.byId("countText").setText("Total: " + data.length);

                if (data.length === 0) {
                    sap.m.MessageToast.show("No components found");
                }

            } catch (err) {
                console.error(err);
                sap.m.MessageBox.error("Error fetching components");
            }
        },

        onLoadComponents: function () {
            var material = this.byId("filterMaterialInput").getValue();

            if (!material) {
                sap.m.MessageToast.show("Enter material");
                return;
            }

            this.loadComponents(material);
        }

    });

});