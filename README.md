# AI 연구에 대한 생각 아카이브

https://talium0713.github.io/blog

첫 화면의 밝은 점 하나가 글 하나입니다. 글이나 링크를 올리면 점과 실이 자동으로 추가되고, 글마다 제목에서 뽑은 고유한 그림이 생깁니다.

- 흰색: `links.yml` 에 적은 외부 자료 (유튜브, 책, 논문, 포스트)
- 파란색: `posts/` 의 글
- 자홍색: `pinned/` 의 글, 또는 글 앞부분에 `accent: true` 를 적은 글 (연재 중이거나 중요한 글)

## 새 글
1. `_examples/post` 폴더를 `posts/글이름` 으로 복사하고 `index.qmd` 를 고칩니다. 이미지와 GIF는 같은 폴더에 넣습니다.
2. `draft: true` 를 지우고 push 하면 자동으로 게시됩니다.

수식, 그림, GIF 넣는 법은 `_examples/sample/index.qmd` 에 있습니다. 저장소가 공개라서 `draft: true` 인 원고도 GitHub에서는 보입니다. 보여주고 싶지 않은 글은 `_drafts/` 에 둡니다.

## 디자인
`theme.scss` 와 `_design/` 에 있습니다. 내 컴퓨터에서 미리 보려면 `quarto preview` 를 실행합니다.
