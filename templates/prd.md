# Product Requirements Document
## [PROJECT_NAME] — [TAGLINE]

**Version:** 1.0  
**Date:** [DATE]  
**Target Launch:** [DATE]  
**Platform:** [Web/Mobile/Other]

---

## 1. Executive Summary

[2-3 sentences describing what the product does and why it matters]

---

## 2. Technology Preferences (Optional)

> **Note:** Leave blank to let the Architect agent recommend the best stack.

| Preference | Value | Reason |
|------------|-------|--------|
| **Framework** | [React/Vue/Svelte/Angular/Any] | [Team expertise, etc.] |
| **Backend** | [Node/Python/Serverless/Any] | [Performance needs, etc.] |
| **Database** | [Firebase/Supabase/Postgres/Any] | [Real-time needs, etc.] |
| **Hosting** | [Vercel/Firebase/AWS/Any] | [Budget, region, etc.] |

---

## 3. Target Users

### Primary
- **Who:** [Description]
- **Pain Point:** [What problem they have]
- **Goal:** [What they want to achieve]

### Secondary
- **Who:** [Description]
- **Pain Point:** [What problem they have]
- **Goal:** [What they want to achieve]

---

## 3. User Flows

### Flow 1: [Name]
1. User lands on [page]
2. User enters [information]
3. System [does something]
4. User sees [result]

### Flow 2: [Name]
1. [Steps...]

---

## 4. Features

### P0: Must-Have (Launch Blockers)
- [ ] Feature 1 — [Brief description]
- [ ] Feature 2 — [Brief description]

### P1: Should-Have (Week 1 Post-Launch)
- [ ] Feature 3 — [Brief description]

### P2: Nice-to-Have (Future)
- [ ] Feature 4 — [Brief description]

---

## 5. Data Schema

### Entity: [Name]
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | Yes | Unique identifier |
| createdAt | timestamp | Yes | Creation time |
| [field] | [type] | [Y/N] | [desc] |

---

## 6. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| [Metric 1] | [Value] | [How to measure] |
| [Metric 2] | [Value] | [How to measure] |

---

## 7. Non-Functional Requirements

### Performance
- Page load < 3s on 3G
- Time to Interactive < 5s

### Security
- HTTPS only
- OWASP Top 10 compliance

### Accessibility
- WCAG 2.1 AA compliance
- Keyboard navigable

---

## 8. Out of Scope

<!-- List features explicitly NOT included in this version -->
- [Feature X]
- [Feature Y]

---

## 9. Dependencies

| Dependency | Provider | Purpose |
|------------|----------|---------|
| [Service] | [Company] | [Why needed] |

---

## 10. Timeline

| Milestone | Date | Description |
|-----------|------|-------------|
| Dev Start | [Date] | Begin implementation |
| Alpha | [Date] | Internal testing |
| Beta | [Date] | Limited user testing |
| Launch | [Date] | Public release |
