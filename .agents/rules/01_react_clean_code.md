# REACT 18 CLEAN CODE & COMPONENT STANDARDS

## 1. Structure of a Component
```javascript
// 1. Imports (React -> 3rd party -> components -> hooks -> utils -> styles)
import React, { useState, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

// 2. Constants / Types
// 3. Component Definition
export const ComponentName = ({ propA, propB }) => {
  // Hooks
  const { t } = useTranslation();
  
  // State
  const [loading, setLoading] = useState(false);

  // Memos & Callbacks
  const computedData = useMemo(() => { /* heavy calculation */ }, [propA]);
  const handleAction = useCallback(() => { /* handler logic */ }, []);

  // Early returns (Loading / Empty / Error)
  if (loading) return <LoadingSpinner />;

  // Main Render
  return (
    <div className="...">
      {/* JSX presentation */}
    </div>
  );
};
```

## 2. Best Practices
- Giữ component dưới 250 dòng. Nếu vượt quá, hãy tách thành các sub-components.
- Sử dụng destructured props rõ ràng.
- Đặt tên handler có tiền tố `handle` (ví dụ: `handleSubmit`, `handleSelectTab`).
