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

// @ts-check

import tdengineTheme from './src/prism/tdengine-theme';
import customSidebarItemsGenerator from './src/sidebar';
import { buildDocsVersions } from './src/versions';
import versions from './versions.json';
import assembleConfig from './assemble_config.json';

const docsBaseUrl = (process.env.DOCS_BASE_URL || '/').replace(/\/+$/, '/');

// 产品打包（idmp frontend/scripts/build-docs.sh）只需要当前版本文档；
// 官方文档站独立构建（just build / pnpm build）不设该变量，仍全量构建归档版本。
const onlyCurrentVersion = process.env.DOCS_ONLY_CURRENT === 'true';

const getLocale = () => process.env.DOCUSAURUS_CURRENT_LOCALE || 'zh-Hans';

const getSiteUrl = () => {
  // 英文站独立构建时必须使用英文域名，否则 canonical / sitemap 会全部落到中文域。
  if (getLocale() === 'en') {
    return 'https://idmpdocs.tdengine.com';
  }
  return 'https://idmpdocs.taosdata.com';
};

const getTitle = () => {
  if (getLocale() === 'en') {
    return 'TDengine IDMP Documentation | TDengine';
  }
  return 'TDengine IDMP 文档 | 涛思数据';
};

const getGTMID = () => {
  if (getLocale() === 'en') {
    return 'GTM-TFHMZLS3';
  }
  return 'GTM-MLW247PH';
};

const getMenu = () => {
  if (getLocale() === 'en') {
    return [
      {
        label: 'TSDB Docs',
        to: 'https://docs.tdengine.com',
        position: 'right',
        target: '_blank',
        rel: 'noopener noreferrer',
      },
      {
        label: 'Cloud',
        to: 'https://cloud.tdengine.com',
        position: 'right',
        target: '_blank',
        rel: 'noopener noreferrer',
      },
      {
        label: 'Contact Us',
        to: 'https://tdengine.com/contact/',
        position: 'right',
        target: '_blank',
        rel: 'noopener noreferrer',
      },
      {
        type: 'search',
        position: 'right',
        className: 'navbarSearchTemp'
      },
    ]
  }
  return [
    {
      label: 'AI 问答',
      to: 'https://chat.taosdata.com/',
      position: 'right',
      target: '_blank',
      rel: 'noopener noreferrer',
    },
    {
      label: 'TSDB 文档',
      to: 'https://docs.taosdata.com/',
      position: 'right',
      target: '_blank',
      rel: 'noopener noreferrer',
    },
    {
      label: 'Cloud',
      to: 'https://cloud.taosdata.com/',
      position: 'right',
      target: '_blank',
      rel: 'noopener noreferrer',
    },
    {
      label: '联系我们',
      to: 'https://www.taosdata.com/contactus',
      position: 'right',
      target: '_blank',
      rel: 'noopener noreferrer',
    },
    {
      type: 'search',
      position: 'right',
      className: 'navbarSearchTemp'
    },
  ];
};

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: getTitle(),
  tagline: '工业互联网全量设备的元数据可视化管理系统',
  favicon: '/favicon.ico',
  future: {
    v4: true,
    experimental_faster: true
  },
  url: getSiteUrl(),
  trailingSlash: true,
  baseUrl: docsBaseUrl,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'throw'
    },
    mermaid: true
  },
  themes: ['@docusaurus/theme-mermaid'],
  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['en', 'zh-Hans'],
    localeConfigs: {
      'en': {
        label: 'English',
        // GEO：hreflang 使用 en / zh-Hans，与双站域名对应。
        htmlLang: 'en',
        // baseUrl: '/',
        url: 'https://idmpdocs.tdengine.com'
      },
      'zh-Hans': {
        label: '简体中文',
        htmlLang: 'zh-Hans',
        // baseUrl: '/',
        url: 'https://idmpdocs.taosdata.com'
      },
    },
  },
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          breadcrumbs: false,
          sidebarPath: require.resolve('./sidebars.js'),
          sidebarItemsGenerator: customSidebarItemsGenerator,
          versions: buildDocsVersions(versions),
          // 配合 CI checkout fetch-depth: 0 / GIT_DEPTH: 0 输出真实 Git 修改日期。
          showLastUpdateTime: true,
          ...(process.env.PDF_BUILD === 'true'
            ? { exclude: ['**/21-release-history/**'] }
            : {}),
          includeCurrentVersion: true,
          lastVersion: 'current',
          ...(onlyCurrentVersion ? { onlyIncludeVersions: ['current'] } : {})
        },
        googleTagManager: {
          containerId: getGTMID()
        },
        sitemap: {
          lastmod: 'datetime',
          changefreq: 'weekly',
          priority: null,
          // 归档版、标签页与中转页不进入 sitemap；归档页靠 noindex 告知爬虫。
          ignorePatterns: [
            '/2.0.3/**',
            '/2.0.2/**',
            '/2.0.1/**',
            '/2.0.0/**',
            '/1.0.*/**',
            '/tags/**',
            '/redirect/**',
            '/blog-redirect/**',
          ],
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: 'light',
        disableSwitch: true,
        respectPrefersColorScheme: false,
      },
      docs: {
        sidebar: {
          hideable: true,
          autoCollapseCategories: true,
        }
      },
      algolia: {
        appId: 'FP08SIOFZ3',
        apiKey: '89d4d983122a141b426e52fdca50e3a0',
        indexName: 'tdasset_index',
        searchPagePath: false
      },
      metadata: [
        {
          name: 'description',
          content: 'TDengine Industrial Data Management Platform（TDengine IDMP）是一物联网、工业数据管理系统，它通过经典的树状结构组织传感器、设备采集的数据，实现数据的语境化、标准化、并提供实时分析、可视化、事件管理与报警等功能，旨在帮助企业从运营数据中挖掘出商业价值',
        },
        {
          name: 'baidu-site-verification',
          content: 'code-Fvrqff6sDg',
        },
      ],

      navbar: {
        hideOnScroll: true,
        logo: {
          alt: 'TDengine IDMP',
          src: '/img/tdengine-idmp.svg'
        },
        items: getMenu(),
      },
      prism: {
        theme: tdengineTheme,
        additionalLanguages: [
          'bash',
          'batch',
          'ini',
          'powershell'
        ]
      },
      zoom: {
        selector: '.markdown :not(em) > img, img[data-zoom]',
        background: { light: '#fff', dark: '#333' }
      },
    }),
  plugins: [
    [
      'docusaurus-plugin-image-zoom',
      {
        selector: '.theme-doc-markdown img, .markdown img, .theme-doc-content img',
        background: 'rgba(0,0,0,0.8)',
        zoomMargin: 32,
      },
    ],
  ],
  stylesheets: [
    `${docsBaseUrl}fonts/css/ibm-plex.min.css`
  ],
  customFields: {
    assembleConfig,
    versions,
    onlyCurrentVersion,
    ltsVersion: assembleConfig.assembleVersions.lts.version,
    latestVersion: assembleConfig.assembleVersions.latest.version
  }
};

export default config;
