---
title: Protecting Our Own Tenant in a Multi-Tenant SaaS
slug: protecting-our-own-tenant-in-a-multi-tenant-saas
summary: "We use Optimo, our own app for HR teams, so our employee data is in the same product as our customers' data. We limit who can get to it with several layers, and that includes ourselves."
publishDate: 2025-11-24
author:
  name: Ashwini Chaudhary
  url: https://ashwch.com
tags:
  - engineering
  - security
  - django
  - multi-tenant
  - saas
sourceType: repost
sourceSiteName: ashwch.com
sourceUrl: https://ashwch.com/protecting-our-own-tenant-in-a-multi-tenant-saas/
canonicalUrl: https://ashwch.com/protecting-our-own-tenant-in-a-multi-tenant-saas/
---

*This post was originally published on [ashwch.com](https://ashwch.com/protecting-our-own-tenant-in-a-multi-tenant-saas/).*

If your own company is a tenant in your own product, it should be the hardest one to access, not the easiest.

At Diversio, one of the products we build is Optimo, a multi-tenant SaaS that helps HR and people teams work with sensitive employee and organizational data. Most Optimo organizations belong to customers. One belongs to us. That internal Diversio org inside Optimo holds our own employee and company data, and our engineers and Client Success team use the same product surfaces to support both.

[Read the full post on ashwch.com →](https://ashwch.com/protecting-our-own-tenant-in-a-multi-tenant-saas/)
