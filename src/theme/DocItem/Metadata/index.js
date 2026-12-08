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

import React from 'react';
import Head from '@docusaurus/Head';
import DocItemMetadata from '@theme-original/DocItem/Metadata';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {buildTechArticleJsonLd} from '@site/src/seo/jsonld';

export default function DocItemMetadataWrapper(props) {
  const {metadata} = useDoc();
  const {siteConfig, i18n} = useDocusaurusContext();
  const jsonLd = buildTechArticleJsonLd({
    locale: i18n.currentLocale,
    siteUrl: siteConfig.url,
    baseUrl: siteConfig.baseUrl,
    title: metadata.title,
    description: metadata.description,
    permalink: metadata.permalink,
  });

  return (
    <>
      <DocItemMetadata {...props} />
      <Head>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Head>
    </>
  );
}
