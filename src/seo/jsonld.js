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

/**
 * JSON-LD builders for IDMP docs (GEO / Docusaurus SEO).
 * Site graph: Organization + WebSite + SoftwareApplication
 * Doc pages: TechArticle linked to the site graph
 */

const ORG = {
  'zh-Hans': {
    '@type': 'Organization',
    '@id': 'https://www.taosdata.com/#organization',
    name: '涛思数据',
    alternateName: ['TDengine', 'TAOS Data', '北京涛思数据科技有限公司'],
    legalName: '北京涛思数据科技有限公司',
    url: 'https://www.taosdata.com/',
    description:
      '涛思数据（TAOS Data）专注于工业 AI 数据基础设施研发，核心产品 TDengine 是由高性能时序数据库 TDengine TSDB 与 AI 原生工业数据管理平台 TDengine IDMP 组成的工业数据平台。',
    sameAs: ['https://tdengine.com/', 'https://github.com/taosdata/TDengine'],
  },
  en: {
    '@type': 'Organization',
    '@id': 'https://tdengine.com/#organization',
    name: 'TDengine',
    alternateName: ['TAOS Data', '涛思数据'],
    legalName: 'TAOS Data, Inc.',
    url: 'https://tdengine.com/',
    description:
      'TDengine is an AI-powered industrial data platform combining the high-performance time-series database TDengine TSDB and the AI-native industrial data management platform TDengine IDMP.',
    sameAs: ['https://www.taosdata.com/', 'https://github.com/taosdata/TDengine'],
  },
};

const PRODUCT = {
  'zh-Hans': {
    url: 'https://www.taosdata.com/idmp',
    description:
      'AI 原生的工业数据管理平台，提供工业本体建模、统一数据目录、实时可视化、根因分析与工业智能体运行时。',
  },
  en: {
    url: 'https://tdengine.com/idmp/',
    description:
      'An AI-native industrial data management platform for asset modeling, data contextualization, real-time analytics, visualization, events, and industrial agents.',
  },
};

function normalizeSiteUrl(siteUrl) {
  return String(siteUrl || '').replace(/\/+$/, '');
}

function withTrailingSlash(pathOrUrl) {
  if (!pathOrUrl || pathOrUrl.endsWith('/')) {
    return pathOrUrl;
  }
  // Keep file-like URLs unchanged (robots.txt / sitemap.xml / llms.txt).
  if (/\.[a-z0-9]+$/i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  return `${pathOrUrl}/`;
}

function absoluteUrl(siteUrl, baseUrl, permalink) {
  const origin = normalizeSiteUrl(siteUrl);
  if (!permalink) {
    return `${origin}/`;
  }
  if (/^https?:\/\//i.test(permalink)) {
    return withTrailingSlash(permalink);
  }
  const base = String(baseUrl || '/').replace(/\/+$/, '/');
  const path = permalink.startsWith('/') ? permalink : `${base}${permalink}`;
  return withTrailingSlash(`${origin}${path}`);
}

/**
 * @param {{locale?: string, siteUrl: string, siteName?: string}} opts
 */
export function buildSiteJsonLd({locale = 'zh-Hans', siteUrl, siteName}) {
  const lang = locale === 'en' ? 'en' : 'zh-Hans';
  const origin = normalizeSiteUrl(siteUrl);
  const org = ORG[lang];
  const product = PRODUCT[lang];
  const websiteId = `${origin}/#website`;
  const softwareId = `${product.url.replace(/\/+$/, '')}#software`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      org,
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: `${origin}/`,
        name:
          siteName ||
          (lang === 'en'
            ? 'TDengine IDMP Documentation'
            : 'TDengine IDMP 文档'),
        inLanguage: lang === 'en' ? 'en' : 'zh-Hans',
        publisher: {'@id': org['@id']},
      },
      {
        '@type': 'SoftwareApplication',
        '@id': softwareId,
        name: 'TDengine IDMP',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Linux, Windows, Docker, Kubernetes',
        url: product.url,
        softwareHelp: `${origin}/`,
        publisher: {'@id': org['@id']},
        description: product.description,
      },
    ],
  };
}

/**
 * @param {{
 *   locale?: string,
 *   siteUrl: string,
 *   baseUrl?: string,
 *   title: string,
 *   description?: string,
 *   permalink: string,
 * }} opts
 */
export function buildTechArticleJsonLd({
  locale = 'zh-Hans',
  siteUrl,
  baseUrl = '/',
  title,
  description,
  permalink,
}) {
  const lang = locale === 'en' ? 'en' : 'zh-Hans';
  const origin = normalizeSiteUrl(siteUrl);
  const org = ORG[lang];
  const pageUrl = absoluteUrl(siteUrl, baseUrl, permalink);

  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    description: description || undefined,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    inLanguage: lang === 'en' ? 'en' : 'zh-Hans',
    isPartOf: {'@id': `${origin}/#website`},
    publisher: {'@id': org['@id']},
    about: {
      '@type': 'SoftwareApplication',
      name: 'TDengine IDMP',
    },
  };
}

