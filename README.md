# blog

주소: https://talium0713.github.io/blog

## 화면 구성
- 맨 위 고정 글: `pinned/` 폴더에 있는 글
- 그 아래 최신순 목록: `posts/` 의 글과 `links.yml` 의 링크가 날짜순으로 섞여 나옵니다.

## 링크 올리기 (유튜브, 포스트, 논문)
`links.yml` 에 항목을 하나 추가합니다. GitHub 웹이나 앱에서 바로 고쳐도 됩니다.

## 새 글 쓰기
1. `_examples/post` 폴더를 복사해 `posts/글이름` 으로 둡니다. 고정하려면 `pinned/글이름` 에 둡니다.
2. `index.qmd` 를 고치고, 이미지와 GIF는 같은 폴더에 넣습니다. 대표 이미지가 없으면 `image:` 줄을 지웁니다.
3. `draft: true` 를 지우고 push 하면 자동으로 게시됩니다.

수식, 그림, GIF 넣는 법은 `_examples/sample/index.qmd` 에 있습니다.

## 아직 공개하지 않을 글
- `draft: true` 는 블로그 화면에서만 글을 숨깁니다. 저장소가 공개라면 원고 파일은 누구나 볼 수 있습니다.
- 보여주고 싶지 않은 글은 `_drafts/` 에 둡니다. git 명령으로 올릴 때 이 폴더는 빠집니다. GitHub 웹에서 직접 업로드할 때는 이 폴더를 빼고 올리세요.
- 공개할 때는 `_drafts/글이름` 폴더를 `posts/` 로 옮기고 날짜를 고칩니다.

내 컴퓨터에서 미리 보려면 Quarto를 설치하고 `quarto preview` 를 실행합니다.
