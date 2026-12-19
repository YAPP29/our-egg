-- 회고 사진 저장소. 공개 버킷 photos: 5MB 이하, 이미지 형식만.
-- answers.photo_path에는 이 버킷의 공개 주소(전체 URL)를 그대로 넣는다.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- storage.objects에는 정책을 만들지 않는다.
-- 읽기: 공개 버킷이라 공개 주소로 열 때는 정책이 필요 없다. 정책이 없으니 목록 조회는 막힌다.
-- 쓰기: POST /api/photo가 모임원인지 확인한 뒤 service role로만 올린다(RLS를 거치지 않는다).
--       정책이 없으니 로그인한 사용자가 브라우저에서 직접 올리거나 지울 수 없다.
