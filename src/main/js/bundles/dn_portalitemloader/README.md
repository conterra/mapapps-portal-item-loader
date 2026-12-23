# dn_portalitemloader

This bundle allows you to search ArcGIS portals and CSW catalogs for services and add them to your map.apps app.

## Usage

1. Add the bundle `dn_portalitemloader` to your app.
2. Configure your portals as described in the configuration section below.

To make the functions of this bundle available to the user, the following tool can be added to a toolset:

| Tool ID                    | Component                  | Description              |
| -------------------------- | -------------------------- | ------------------------ |
| portalItemLoaderToggleTool | PortalItemLoaderToggleTool | Show or hide the widget. |

### Optional bundles

| Bundle            | Purpose                                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `sdi_loadservice` | Adds services from CSW catalogs (map.apps SDI). Without it, only Esri services can be added from CSW catalogs. |
| `toc`             | Opens the table of contents and highlights a layer after it was added.                                   |

## Configuration

### Sample

```json
"dn_portalitemloader": {
    "Config": {
        "portals": [
            {
                "id": "living_atlas",
                "title": "ArcGIS Living Atlas",
                "url": "https://arcgis.com",
                "type": "portal",
                "filter": "group:47dd57c9a59d458c86d3d6b978560088",
                "authMode": "auto"
            },
            {
                "id": "gdi_de",
                "title": "GDI-DE",
                "url": "https://gdk.gdi-de.org/gdi-de/srv/ger/csw",
                "type": "csw",
                "filter": "
                    <ogc:PropertyIsEqualTo>
                        <ogc:PropertyName>dc:type</ogc:PropertyName>
                        <ogc:Literal>service</ogc:Literal>
                    </ogc:PropertyIsEqualTo>
                ",
                "itemPageUrl": "https://gdk.gdi-de.org/gdi-de/srv/ger/catalog.search#/metadata/{id}",
                "visibleElements": {
                    "sortBy": true,
                    "typeFilter": true,
                    "itemThumbnail": false,
                    "serviceType": true,
                    "owner": true,
                    "views": true,
                    "modified": true
                }
            }
        ],
        "layout": "grid",
        "rowsPerPageItems": [
            25,
            50,
            100
        ],
        "pagination": {
            "rowsPerPage": 25
        },
        "visibleElements": {
            "sortBy": true,
            "typeFilter": true,
            "itemThumbnail": true,
            "serviceType": true,
            "owner": true,
            "views": true,
            "modified": true
        }
    }
}
```

### Config

| Property                               | Type            | Possible Values               | Default            | Description                                                                                                       |
| -------------------------------------- | --------------- | ----------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| portals                                | Array           |                               |                    | The portals and CSW catalogs available for selection, see [portals](#portals).                                   |
| layout                                 | String          | `grid` &#124; `list`          | `grid`             | The default layout of the results.                                                                                |
| rowsPerPageItems                       | Array           |                               | `[25, 50, 100]`    | The possible numbers of results per page.                                                                         |
| pagination                             | Object          |                               | `{"rowsPerPage": 25}` | The default number of results per page.                                                                       |
| visibleElements                        | VisibleElements |                               |                    | The elements shown in the UI, see [visibleElements](#visibleelements).                                           |
| useMapAppsSdiWizardAdderForPortalItems | Boolean         | `true` &#124; `false`         | `false`            | Add ArcGIS portal items with the `sdi_loadservice` wizard instead of directly. CSW records are added with the wizard, except single OGC API Features collections. |
| hideCswContentWithoutService           | Boolean         | `true` &#124; `false`         | `false`            | Hide CSW records without a recognized service instead of showing them as "No Service".                           |
| showNonAddablePortalItems              | Boolean         | `true` &#124; `false`         | `true`             | Show items that cannot be added to the map (no service URL) with a disabled add button. With `false`, they are removed from the results. |
| rootId                                 | String          |                               | `my_services`      | The id of the group layer that directly added layers are put into.                                               |
| rootTitle                              | String          |                               | "My Services"      | The title of this group layer.                                                                                    |
| typeFiltersPortal, typeFiltersCSW      | Array           |                               |                    | The entries of the type filter for portals and CSW catalogs (`id`, `title`).                                     |
| spaceFiltersPortal                     | Array           |                               |                    | The entries of the space filter for portals (`id`, `title`).                                                     |
| sortByFields                           | Array           |                               |                    | The entries of the sort by option (`id`, `title`).                                                               |

`typeFiltersPortal`, `typeFiltersCSW`, `spaceFiltersPortal` and `sortByFields` replace the default entries completely when they are set in the app.

### portals

| Property        | Type            | Possible Values                                                  | Default | Description                                                                                                       |
| --------------- | --------------- | ---------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------- |
| id              | String          |                                                                  |         | The unique identifier of the portal.                                                                              |
| title           | String          |                                                                  |         | The title of the portal.                                                                                          |
| url             | String          |                                                                  |         | The URL of the portal or of the CSW endpoint.                                                                     |
| type            | PortalType      | `portal` &#124; `csw`                                            |         | The type of the portal.                                                                                           |
| filter          | String          |                                                                  |         | The predefined filter of the portal: a portal search query (type `portal`) or an OGC filter in XML (type `csw`). |
| authMode        | PortalAuthMode  | `auto` &#124; `anonymous` &#124; `immediate` &#124; `no-prompt`  |         | The authentication mode of the portal. Only for type `portal`.                                                   |
| itemPageUrl     | String          |                                                                  |         | The URL of the item page. `{id}` is replaced by the id of the record. Only for type `csw`.                       |
| preferOgcApiFeatures | Boolean    | `true` &#124; `false`                                            | `false` | Offer the OGC API Features link of a record even if the record also links an ArcGIS service, WMS or WFS. Only for type `csw`. |
| visibleElements | VisibleElements |                                                                  |         | The elements shown in the UI for this portal. Replaces the global `visibleElements` completely, so all elements have to be listed. |

### visibleElements

| Property            | Type    | Possible Values       | Default | Description                                                                         |
| ------------------- | ------- | --------------------- | ------- | ----------------------------------------------------------------------------------- |
| sortBy              | Boolean | `true` &#124; `false` | `true`  | Indicates whether to show the sort by option.                                       |
| typeFilter          | Boolean | `true` &#124; `false` | `true`  | Indicates whether to show the type filter.                                          |
| itemThumbnail       | Boolean | `true` &#124; `false` | `true`  | Indicates whether to show item thumbnails.                                          |
| serviceType         | Boolean | `true` &#124; `false` | `true`  | Indicates whether to show the service type of an item.                              |
| owner               | Boolean | `true` &#124; `false` | `true`  | Indicates whether to show the owner of an item.                                     |
| views               | Boolean | `true` &#124; `false` | `true`  | Indicates whether to show the views of an item.                                     |
| modified            | Boolean | `true` &#124; `false` | `true`  | Indicates whether to show the modification date of an item.                        |
| advancedLayerAdding | Boolean | `true` &#124; `false` | `false` | Indicates whether to show a second button that adds the item with the `sdi_loadservice` wizard. |

## Adding services

| Source              | How items are added                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------ |
| ArcGIS portal items | Directly to the map. Set `useMapAppsSdiWizardAdderForPortalItems` to `true` to use the `sdi_loadservice` wizard instead. |
| CSW records         | With the `sdi_loadservice` wizard. A record that describes a single OGC API Features collection is added directly to the map. |

Why the difference? A portal item contains everything needed to create a layer. A CSW record only links to a service. The `sdi_loadservice` wizard fills the gaps: it reads the service and lets the user choose the layers.

Without `sdi_loadservice`, only Esri services can be added from CSW catalogs.

Set `visibleElements.advancedLayerAdding` to `true` to show a second button that always uses the wizard.

## Services in CSW catalogs

In records of a CSW catalog, the bundle recognizes these services by the links (`dc:URI`) of a record, in this order:

| Service type     | Recognized by                                                                                                                                                          |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Esri             | protocol `ESRI:REST`                                                                                                                                                   |
| WMS              | protocol `OGC:WMS` or `OGC Web Map Service`, or "WMS" in the link                                                                                                     |
| WFS              | protocol `OGC:WFS` or `OGC Web Feature Service`, or "WFS" in the link                                                                                                 |
| OGC API Features | protocol, name or description of the link, e.g. `OGC API-Features` or `OGC API - Features (OAF)`, or a link to the collections of an API (`.../collections`, `.../collections/{collectionId}`) |

For an OGC API Features service, the wizard is opened with the collections of the API (`.../collections`), so that all its collections are added as one group layer.
If all OGC API Features links of a record point to the same collection (`.../collections/{collectionId}`), only this collection is added, directly and without the wizard. The `advancedLayerAdding` button still opens the wizard with all collections of the service.

Below the service type, CSW records show what is added: "Dataset" for a single collection, "Service" for a whole service. The tooltips of the add buttons say the same.

OGC API Features services are usually registered as download services. A filter on view services (`srv:serviceType` = `view`) therefore hides most of them.
To list the OGC API Features services of a catalog, a filter like this one can be used:

```json
"filter": "
    <ogc:PropertyIsEqualTo>
        <ogc:PropertyName>OnlineResourceType</ogc:PropertyName>
        <ogc:Literal>OGC API-Features</ogc:Literal>
    </ogc:PropertyIsEqualTo>
"
```

The supported filter properties depend on the catalog software. MetaVer, for example, does not know `OnlineResourceType`; there, `ServiceTypeVersion` like `*API*` lists the OGC API Features services.

Some providers add the OGC API Features link to dataset records that also link a WMS or WFS. By default, the WMS or WFS is offered for these records. Set `preferOgcApiFeatures` to `true` to offer the OGC API Features service instead.

## Table of contents action

This bundle provides a toc action that opens the item page of a portal item. To add this action to the toc, add the `portal-item-link` action to the available toc actions in the toc bundle:

```json
"toc": {
    "Config": {
        "actions": [
            "portal-item-link",
            "zoom-to-extent",
            "activate-children",
            "deactivate-children",
            "change-opacity",
            "show-description",
            "show-copyright"
        ]
    }
}
```

Otherwise you can simply use all available actions:

```json
"toc": {
    "Config": {
        "actions": ["*"]
    }
}
```
