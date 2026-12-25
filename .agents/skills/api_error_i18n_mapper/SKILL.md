---
name: api_error_i18n_mapper
description: Hướng dẫn bắt và ánh xạ mã lỗi backend sang thông điệp tiếng Việt thân thiện với mapApiErrorToI18n và ModalError
---

# SKILL: API ERROR I18N MAPPER WORKFLOW

## 1. Files mục tiêu
- `src/utils/mapApiErrorToI18n.js`
- `src/utils/errorHandler.js`
- `src/components/admin/ui/ModalStatus/index.jsx` (`ModalError`)

## 2. Quy chuẩn bắt lỗi và hiển thị cho người dùng
Tuyệt đối KHÔNG hiển thị lỗi thô tiếng Anh (như `Internal Server Error` hay `Request failed with status code 500`) lên giao diện.

```javascript
import { ModalError } from "@/components/admin/ui/ModalStatus";
import { mapSocialErrorDetailToMessage } from "@/utils/mapApiErrorToI18n";
import { useTranslation } from "react-i18next";
import { useState } from "react";

export const useApiErrorHandler = () => {
  const { t } = useTranslation();
  const [errorModal, setErrorModal] = useState({ open: false, title: "" });

  const handleError = (error) => {
    // 1. Trích xuất error code hoặc message chi tiết
    const errData = error?.response?.data || error?.data || error;
    const errorCode = errData?.code || errData?.errorCode;
    
    // 2. Map qua i18n
    let userMessage = t("error.default_server_error");
    if (errorCode) {
      userMessage = t(`api_errors.${errorCode}`, {
        defaultValue: errData?.message || t("error.general"),
      });
    } else if (errData?.message) {
      userMessage = errData.message;
    }

    // 3. Hiển thị qua ModalError đồ họa
    setErrorModal({ open: true, title: userMessage });
  };

  const closeErrorModal = () => setErrorModal({ open: false, title: "" });

  return { handleError, errorModal, closeErrorModal };
};
```
