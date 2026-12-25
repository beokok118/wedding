---
name: tanstack_query_lifecycle
description: Hướng dẫn quản lý Server State, Query Key Factory, Cache Invalidation tự động qua apiHooks
---

# SKILL: TANSTACK REACT QUERY V5 LIFECYCLE

## 1. Cấu trúc Query Key Factory
Tạo key factory phân cấp để quản lý cache an toàn:

```javascript
export const campaignKeys = {
  all: ["campaigns"],
  lists: () => [...campaignKeys.all, "list"],
  list: (filters) => [...campaignKeys.lists(), { filters }],
  details: () => [...campaignKeys.all, "detail"],
  detail: (id) => [...campaignKeys.details(), id],
};
```

## 2. Chuẩn sử dụng `useApiQuery` & `useApiMutation`
```javascript
import { useApiQuery, useApiMutation } from "@/api/apiHooks";
import { apiGet, apiDelete } from "@/api/apiClient";

// Fetch detail
export const useCampaignDetail = (id) => {
  return useApiQuery(
    campaignKeys.detail(id),
    () => apiGet(`/api/v1/campaigns/${id}`),
    { enabled: !!id }
  );
};

// Delete mutation với auto invalidate
export const useDeleteCampaign = () => {
  return useApiMutation(
    (id) => apiDelete(`/api/v1/campaigns/${id}`),
    ["campaigns"] // Invalidate mọi query bắt đầu bằng 'campaigns'
  );
};
```
