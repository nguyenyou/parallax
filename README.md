# Parallax

[Explore the first lesson](https://nguyenyou.github.io/parallax/)

Zoom from a whole program into the decisions a compiler makes. The first
example asks why the same three digits can give 14 or 20.

The browser runs two small functions written in Blood and compiled to
WebAssembly. HTML, CSS and a browser module handle interaction and draw the
tree. The diagram illustrates the grouping of two known expressions. It
does not inspect compiler internals or claim a particular machine instruction order.

The [Pages workflow](.github/workflows/pages.yml) verifies the Blood release
archive against its SHA-256 digest, checks the package, builds for wasm32,
and tests every combination of three decimal digits with and without
parentheses before publishing the web directory. The release version is
pinned in package.blood. Update the version, release digest and footer together.

Independent educational project. The design and ink treatment are adapted
from [Blood's site](https://github.com/anomalyco/blood/tree/a35f4bc14d6dfba3d26fcf9b2676319119c378e3/site)
under the [MIT license](web/Blood-LICENSE.txt).
[OpenMono](web/fonts/OpenMono-OFL.txt) and [Anton](web/fonts/anton-OFL.txt)
are bundled under the SIL Open Font License.
