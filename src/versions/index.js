/*
 * Copyright (c) TAOS Data, Inc. All rights reserved.
 *
 * SPDX-License-Identifier: LicenseRef-TAOSData-Commercial
 *
 * This file is proprietary to TAOS Data, Inc. and may contain confidential
 * information. No rights are granted by this file. Use is permitted only
 * under a written agreement with TAOS Data, Inc. or an authorized affiliate.
 * Unauthorized copying, modification, distribution, or disclosure, in whole
 * or in part, by any medium, is strictly prohibited.
 */

const eolCutoff = "0.0";

function buildDocsVersions(versions) {
    const versionToNumber = (v) => {
        if (typeof v !== 'string' || !/^\d/.test(v)) return NaN;
        return Number(v.split('.').map(part => part.padStart(3, '0')).join(''));
    };
    const cutoffValue = versionToNumber(eolCutoff);
    const versionsConfig = {};

    for (const v of versions) {
        const isCloud = v === "cloud";
        const numericValue = versionToNumber(v);
        const isEol = (!isCloud) && numericValue <= cutoffValue;

        versionsConfig[v] = {
            badge: false,
            // 所有已归档版本（含最新归档如 2.0.3）均 noindex；仅 current 可被索引。
            noIndex: !isCloud,
            banner: isEol ? "unmaintained" : "none",
        };
    }
    versionsConfig["current"] = {
        badge: false,
        banner: "none"
    };

    return versionsConfig;
}

module.exports = { buildDocsVersions };
