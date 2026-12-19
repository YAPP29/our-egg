# our-egg

우리들의 알. 얍커톤 CHRISTMAS × SOLO 프로젝트.

## 폴더

```
apps/
  web/        서비스 본체. 화면과 서버 라우트를 함께 둔다.
packages/
  core/       화면과 서버가 같이 쓰는 코드 (데이터, 규칙, 타입)
supabase/     DB 스키마와 마이그레이션
docs/         기획 문서
```

프론트와 백을 루트에서 나누지 않는다. 앱은 `apps/`, 여러 곳에서 같이 쓰는 코드는 `packages/`에 둔다.
