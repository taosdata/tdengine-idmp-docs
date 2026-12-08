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

import React, { useEffect, useMemo } from 'react';
import { useLocation } from '@docusaurus/router';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { buildSiteJsonLd } from '@site/src/seo/jsonld';

const TOC_LINK_SELECTOR = '.table-of-contents__link';
const ANCHOR_LINK_SELECTOR = 'a[href^="#"]';
const NAVBAR_HIDDEN_CLASS = 'navbarHidden_bnBw';

export default function Root({ children }) {
  const location = useLocation();

  useEffect(() => {
    const navbar = document.querySelector('.navbar');
    const body = document.body;
    const tocContainer = document.querySelector('.table-of-contents');

    const hideNavbar = () => {
      navbar?.classList.add(NAVBAR_HIDDEN_CLASS);
    };

    const showNavbar = () => {
      navbar?.classList.remove(NAVBAR_HIDDEN_CLASS);
    };

    const observer = new MutationObserver(() => {
      if (body.classList.contains('medium-zoom--opened')) {
        hideNavbar();
      } else {
        showNavbar();
      }
    });
    observer.observe(body, { attributes: true, attributeFilter: ['class'] });

    const handleLinkClick = (e) => {
      if (
        e.target.closest(TOC_LINK_SELECTOR) ||
        (e.target.closest(ANCHOR_LINK_SELECTOR) &&
          e.target.getAttribute('href')?.startsWith('#'))
      ) {
        hideNavbar();
      }
    };

    if (tocContainer) {
      tocContainer.addEventListener('click', handleLinkClick);
    }
    document.body.addEventListener('click', handleLinkClick);

    // 页面加载或路由切换时，如果有 hash，自动收起导航栏
    if (window.location.hash) {
      hideNavbar();
    }

    return () => {
      observer.disconnect();
      if (tocContainer) {
        tocContainer.removeEventListener('click', handleLinkClick);
      }
      document.body.removeEventListener('click', handleLinkClick);
      showNavbar();
    };
  }, [location.pathname]);

  const {i18n, siteConfig} = useDocusaurusContext();
  const locale = i18n?.currentLocale || i18n?.defaultLocale || 'zh-Hans';
  // Site-level JSON-LD via Head children (script body). Prefer this over
  // docusaurus.config headTags.innerHTML, which can serialize as an attribute.
  // Docs: https://docusaurus.io/docs/seo
  const siteJsonLd = useMemo(
    () =>
      buildSiteJsonLd({
        locale,
        siteUrl: siteConfig.url,
        siteName: siteConfig.title,
      }),
    [locale, siteConfig.url, siteConfig.title],
  );

  return (
    <>
      <Head>
        <script type="application/ld+json">{JSON.stringify(siteJsonLd)}</script>
        {locale === 'zh-Hans' && (
          <script async src="https://hm.baidu.com/hm.js?36af43fc308ee9444604d82ec053c128"></script>
        )}
      </Head>
      {children}
    </>
  );
}