///
/// Copyright (C) 2024-2026 con terra GmbH (info@conterra.de)
///
/// Licensed under the Apache License, Version 2.0 (the "License");
/// you may not use this file except in compliance with the License.
/// You may obtain a copy of the License at
///
///         http://www.apache.org/licenses/LICENSE-2.0
///
/// Unless required by applicable law or agreed to in writing, software
/// distributed under the License is distributed on an "AS IS" BASIS,
/// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
/// See the License for the specific language governing permissions and
/// limitations under the License.
///

export interface OgcApiFeaturesService {
    serviceUrl: string,
    collectionUrl?: string
}

interface OgcApiFeaturesLink {
    labelled: boolean,
    landingPage: URL,
    collectionId?: string
}

/**
 * Finds the OGC API Features service in the links (dc:URI) of a CSW record: links labelled as
 * OGC API Features or with "collections" in their path. collectionUrl is only set if all these
 * links point to the same collection.
 */
export function findOgcApiFeaturesService(links: Element[]): OgcApiFeaturesService | undefined {
    const ogcApiLinks = links.map(parseLink).filter((link): link is OgcApiFeaturesLink => !!link);
    if (!ogcApiLinks.length) {
        return undefined;
    }
    const mainLink = ogcApiLinks.find((link) => link.labelled) ?? ogcApiLinks[0];
    const service: OgcApiFeaturesService = { serviceUrl: withPath(mainLink.landingPage, ["collections"], true) };

    const linkedTargets = new Set(ogcApiLinks.map((link) => withPath(link.landingPage, ["collections", link.collectionId ?? ""])));
    if (mainLink.collectionId && linkedTargets.size === 1) {
        service.collectionUrl = withPath(mainLink.landingPage, ["collections", mainLink.collectionId]);
    }
    return service;
}

function parseLink(link: Element): OgcApiFeaturesLink | undefined {
    let url: URL;
    try {
        url = new URL((link.textContent ?? "").trim());
    } catch {
        return undefined;
    }
    const labelled = isLabelledAsOgcApiFeatures(link);
    const pathSegments = url.pathname.split("/").filter((segment) => segment !== "");
    const collectionsIndex = pathSegments.findIndex((segment) => segment.toLowerCase() === "collections");
    if (!labelled && collectionsIndex === -1) {
        return undefined;
    }
    const landingPage = new URL(url.toString());
    landingPage.pathname = (collectionsIndex > -1 ? pathSegments.slice(0, collectionsIndex) : pathSegments).join("/");
    return {
        labelled,
        landingPage,
        collectionId: collectionsIndex > -1 ? pathSegments[collectionsIndex + 1] : undefined
    };
}

function isLabelledAsOgcApiFeatures(link: Element): boolean {
    return ["protocol", "name", "description"].some((attribute) => {
        const label = (link.getAttribute(attribute) ?? "").toLowerCase();
        const words = label.split(/[^a-z]+/);
        return label.replace(/[^a-z]/g, "").includes("ogcapifeatures") || words.includes("oaf") || words.includes("oapif");
    });
}

function withPath(landingPage: URL, segments: string[], keepQuery = false): string {
    const url = new URL(landingPage.toString());
    const landingPageSegments = url.pathname.split("/").filter((segment) => segment !== "");
    url.pathname = [...landingPageSegments, ...segments.filter((segment) => segment !== "")].join("/");
    if (keepQuery) {
        url.searchParams.delete("f");
    } else {
        url.search = "";
    }
    url.hash = "";
    return url.toString();
}
