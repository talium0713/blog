# 생각 복기

https://talium0713.github.io/blog

첫 화면의 밝은 점 하나가 글 하나입니다. 글이나 링크를 올리면 점과 실이 자동으로 추가됩니다. 글 안에 이미지나 GIF가 있으면 첫 번째 것이 목록에 함께 나옵니다.

- 흰색: `links.yml` 에 적은 외부 자료 (유튜브, 책, 논문, 포스트)
- 파란색: `posts/` 의 글
- 자홍색: 고정한 글, 또는 글 앞부분에 `accent: true` 를 적은 글 (연재 중이거나 중요한 글)

## 새 글
1. `_examples/post` 폴더를 `posts/글이름` 으로 복사하고 `index.qmd` 를 고칩니다. 이미지와 GIF는 같은 폴더에 넣습니다.
2. `draft: true` 를 지우고 push 하면 자동으로 게시됩니다.

수식, 그림, GIF 넣는 법은 `_examples/sample/index.qmd` 에 있습니다. 저장소가 공개라서 `draft: true` 인 원고도 GitHub에서는 보입니다. 보여주고 싶지 않은 글은 `_drafts/` 에 둡니다.

## 영어판
글 폴더에 `en.qmd` 를 넣으면 그 글에 KO / EN 버튼이 생기고 영어 첫 화면(`/en/`)에도 영어 제목으로 나옵니다. 없으면 한국어 글로 연결됩니다. 한국어 글을 고치면 `en.qmd` 도 함께 고쳐야 합니다.

## 고정하기
https://talium0713.github.io/blog/?me 를 한 번 열면 그 브라우저에만 고정 버튼이 보입니다 (`?me=off` 로 숨김). 버튼을 누르면 GitHub 이슈 화면이 열리고, 저장소 주인이 만든 이슈만 반영됩니다. 직접 하려면 글 앞부분이나 `links.yml` 항목에 `pin: true` 를 적습니다.

## 디자인
`theme.scss` 와 `_design/` 에 있습니다. 내 컴퓨터에서 미리 보려면 `quarto preview` 를 실행합니다.
