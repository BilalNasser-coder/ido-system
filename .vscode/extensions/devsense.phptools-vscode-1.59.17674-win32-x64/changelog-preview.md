## 1.59.17674 (July 18, 2025)

### Laravel IDE Improvements

- Livewire computed properties in code completion and navigation.
- IntelliSense shows completions from various Laravel packages (e.g. Filament) (views, translation keys, routes, config keys).
- Laravel relationship methods can have return type `HasOne<T,G>` using generics, and the relationship property will have `T` type.
- Completes `$this` with correct type in Blade files, when corresponding component class is found.
- Completes Eloquent attributes found in `casts()` method or `$casts` property.
- Fixes `@error` directive in blade files.

### Formatting

- Added setting for space before unary not [#874](https://github.com/DEVSENSE/phptools-docs/issues/874)
- Fixes an issue where a closing brace was placed on a new line in single-line property hooks [#878](https://github.com/DEVSENSE/phptools-docs/issues/878)

### Diagnostics Improvements

Code diagnostics were improved in general to avoid falsy warnings. This fixes reporting of unknown class names that were checked before, falsy unimplemented abstract methods, invalid type inferring in some numeric operations, etc.

Additionally the editor now checks for unimplemented abstract properties ([#870](https://github.com/DEVSENSE/phptools-docs/issues/870)).

Fixes for [#2322](https://community.devsense.com/d/2322), [#2272](https://community.devsense.com/d/2272), [#2286](https://community.devsense.com/d/2286) (and related).

### Minor Improvements

- Code completion in return type hint without traits ([#887](https://github.com/DEVSENSE/phptools-docs/issues/887)).
- Fixed "dancing" yellow highlights of "todo" tokens.
- Override check of members from traits fixes.

## 1.59.17515 (June 23, 2025)

### Sort 'use' Statements

Newly, order of 'use' statements can be set either to `alphabetic` or `by_length`. This can be set in `settings.json` or in `.editorconfig` where the corresponding `ij_php_import_sorting` directive is respected.

To sort `use`s, follow [the documentation page](https://docs.devsense.com/vscode/code%20actions/organize-uses/). You can sort uses with a code action, automatically on file save, or as auto-fix.

### Laravel IDE Improvements

- `.php.` language files are processed - methods like `trans()`, `__()`, or blade's `@lang` will have completion and navigation with possible translation keys.
- More model attributes in IntelliSense are typed.

### Fixes

- Fixed issues when completion of snippets in blade files inserted `@` twice ([#867](https://github.com/DEVSENSE/phptools-docs/issues/867)).
- Fixed parsing of `Return` in a namespaced name.
- Fixed language server crash with certain polyfill composer packages ([#873](https://github.com/DEVSENSE/phptools-docs/issues/873)).

## 1.59.17478 (June 15, 2025)

### Extract Method, Extract Constant

New code actions to extract selection of code as a function or extract selection as a constant.

### Composer IntelliSense Enhancements

Since `composer.phar` is usually outside the workspace folder, hence it's definitions are unknown to the editor, we have included `composer` IntelliSense database (stubs).

Without doing anything, the editor will recognize Composer's classes that are used e.g. in `/vendor/composer/` files, so they won't be reported as unknown and they can be inspected as well.

If user is developing for example a _Composer_ plugin, they have two options:
- Adding `composer.phar` into the workspace to get IntelliSense (this consumes unnecessary memory though),
- Or preferably adding `composer` stubs into the workspace through the setting `"php.stubs": ["composer", "*"]` or using the command `> Workspace Stubs`.

### IntelliSense Enhancements

- Navigation to constructors through `new self`, `new static`, or `new parent` ([#857](https://github.com/DEVSENSE/phptools-docs/issues/857)).
- Navigation prefers symbols in the current file, if there are ambiguites.
- Handling reserved PHPDoc types ending with `-string`.
- Improved handling of undocumented features of `.phpstorm.meta.php` annotations.
- Inspection of complex trait methods use.
- Use of `$this` in global code and Blade templates is not reported if properly annotated.
- References to callable-string used as a parameter to a `callable` parameter ([#2295](https://community.devsense.com/d/2295-to-go-definition-on-callable-params-in-function-call)).
- Reviewed and fixed URL of all built-in PHP definitions.

### Laravel &amp; Eloquent

- Dynamic properties from relationship methods are added to IntelliSense seamlessly. Their type is infered from the optional generic type anotation.
  ```php
  /** @return HasOne<T> Use generic type annotation to specify type of dynamic property `$relationship`. */
  function relationship(): HasOne { ... }
  ```
- Improved implicit types of Laravel/Eloquent magic methods like `Model::find(int)`, or `Container::make()`.

### Formatting
 
- Prevented automatic collapsing of `foreach` statements into a single line for better readability.
- Fixed an issue where enabling `javascript.format.semicolons` in the JavaScript formatter blocked the PHP formatter from applying changes [#850](https://github.com/DEVSENSE/phptools-docs/issues/850)
- Fixed formatting of block comments when they contain combination of tabs and spaces.
- Fixed formatting of intersetgion types [#2309](https://community.devsense.com/d/2309).

### New Settings

- `php.files.exclude`: glob patterns to exclude files and folders from being indexed by PHP language server, but not excluded from VSCode's Explorer View.
- `php.navigation.referencesScope`: choose whether go to references is strict (requires strictly typed object types), or resolves to any target location possible.
- `phpTools.parallelismLimit`: allows to limit number of background threads used for reading files form disk, parsing, and indexing (user machine setting).

### Breaking Change

HTML auto-update tags was always enabled. Now it respects the VSCode setting `"editor.linkedEditing"` as described on [code.visualstudio.com](https://code.visualstudio.com/docs/languages/html#_auto-update-tags).

### Fixes

- Performance improvements.
- Fix trait member with changed visibility ([#854](https://github.com/DEVSENSE/phptools-docs/issues/854)).
- Blade parser fixes.

## 1.58.17223 (May 2, 2025)

### Method Overrides

Code action to implement selected method overrides has been added. Click on the class header, open quick fix menu (light bulb), and choose `Override Methods`. In the opened quick pick panel, tick some or all the overridable methods, and confirm.

![Implement Method Overrides](https://raw.githubusercontent.com/DEVSENSE/phptools-docs/master/docs/vscode/imgs/vscode-method-overrides.gif)

### Minor Features

- Updated integrated PHP manual and IntelliSense with (undocumented) PHP 8.4 definitions ([#841](https://github.com/DEVSENSE/phptools-docs/issues/841), [#823](https://github.com/DEVSENSE/phptools-docs/issues/823)).
- Respects and suggests `@(psalm|phpstan)-require-(extends|implements)`; for class hierarchy validation, for membres code completion and for code navigation ([#837](https://github.com/DEVSENSE/phptools-docs/issues/837)).
- Respects `@param-closure-this` ([#825](https://github.com/DEVSENSE/phptools-docs/issues/825)).
- Improves diagnostics for passing `&` ref from lambda or any indirect function call ([#831](https://github.com/DEVSENSE/phptools-docs/issues/831)).
- Outline shows visibility of properties and class constants.
- Formatting fixes for mixed JS/PHP code. [#2259](https://community.devsense.com/d/2259-a-comment-to-ignore-formatting-including-js-blocks)
- More specialied return type of `Request::user()` or `Auth::user()`, giving better code completions after `->`.

### Fixes

- Fixing blade formatter indenting too far.
- Fixes crash on domain-joined Unix systems.
- Fixes unwanted newline after a class body when preceded by a comment
- Fixes inline comments after PHP properties being moved to separate lines during formatting [#2245](https://community.devsense.com/d/2245-class-property-comment-after-goes-to-below-it-after-format)

## 1.57.17158 (April 11, 2025)

### New Features

**`"search.exclude"`** setting is respected for _find references_ and _workspace symbols_ features ([thread #780](https://github.com/DEVSENSE/phptools-docs/issues/780)).

### Minor Improvements

- Updated integrated PHP manual and IntelliSense.
- `instanceof` type inferrence improved ([#810](https://github.com/DEVSENSE/phptools-docs/issues/810)).
- Respecting anonymous function `newScope` if in `Closure::bind()` - fixes false warnings and improves code completion.

### Fixes

- Fixed check of anonymous functions passed as a named argument ([#821](https://github.com/DEVSENSE/phptools-docs/issues/821)).
- `"files.exclude"` patterns are treated the same way as in VSCode. There were some differences in the behaviour which should be gone now.
- Both `"files.exclude"` and `"search.exclude"` patterns are case-sensitive.

## 1.57.17031 (March 25, 2025) [...]
## 1.57.16971 (March 12, 2025) [...]
## 1.56.16884 (February 19, 2025) [...]
## 1.56.16853 (February 12, 2025) [...]
## 1.55.16740 (January 22, 2025) [...]
## 1.55.16685 (January 15, 2025) [...]
## 1.54.16574 (December 23, 2024) [...]
## 1.54.16480 (December 10, 2024) [...]
## 1.53.16379 (November 19, 2024) [...]
## 1.53.16338 (November 12, 2024) [...]
## 1.52.16273 (October 30, 2024) [...]
## 1.52.16226 (October 21, 2024) [...]
## 1.51.16099 (September 26, 2024) [...]
## 1.51.15986 (September 10, 2024) [...]
## 1.50.15906 (August 20, 2024) [...]
## 1.50.15872 (August 13, 2024) [...]
## 1.49.15728 (July 8, 2024) [...]
## 1.48.15635 (June 16, 2024) [...]
## 1.47.15512 (May 28, 2024) [...]
## 1.46.15409 (May 9, 2024) [...]
## 1.45.15272 (April 11, 2024) [...]
## 1.45.15260 (April 8, 2024) [...]
## 1.45.15192 (March 26, 2024) [...]
## 1.45.15145 (March 14, 2024) [...]
## 1.45.15061 (February 27, 2024) [...]
## 1.44.14997 (February 14, 2024) [...]
## 1.44.14950 (February 7, 2024) [...]
## 1.44.14925 (February 5, 2024) [...]
## 1.43.14858 (January 24, 2024) [...]
## 1.43.14756 (January 15, 2024) [...]
## 1.42.14626 (December 30, 2023) [...]
## 1.42.14434 (December 12, 2023) [...]
## 1.41.14263 (November 14, 2023) [...]
## 1.40.14103 (October 18, 2023) [...]
## 1.39.13943 (September 20, 2023) [...]
## 1.38.13918 (September 15, 2023) [...]
## 1.38.13779 (September 1, 2023) [...]
## 1.38.13759 (August 30, 2023) [...]
## 1.37.13534 (August 4, 2023) [...]
## 1.36.13417 (July 1, 2023) [...]
## 1.35.13327 (June 20, 2023) [...]
## 1.34.13295 (June 15, 2023) [...]
## 1.34.13120 (May 5, 2023) [...]
## 1.33.12934 (April 8, 2023) [...]
## 1.33.12924 (April 05, 2023) [...]
## 1.32.12895 (March 28, 2023) [...]
## 1.31.12821 (March 20, 2023) [...]
## 1.31.12740 (March 4, 2023) [...]
## 1.30.12484 (February 10, 2023) [...]
## 1.30.12450 (February 9, 2023) [...]
## 1.30.12417 (February 7, 2023) [...]
## 1.29.12304 (January 29, 2023) [...]
## 1.28.12200 (January 21, 2023) [...]
## 1.27.12010 (January 9, 2023) [...]
## 1.26.11866 (January 3, 2023) [...]
## 1.26.11753 (December 28, 2022) [...]
## 1.25.11652 (December 21, 2022) [...]
## 1.25.11537 (December 11, 2022) [...]
## 1.24.11420 (December 1, 2022) [...]
## 1.23.11234 (November 10, 2022) [...]
## 1.22.11089 (October 31, 2022) [...]
## 1.21.10985 (October 23, 2022) [...]
## 1.20.10937 (October 19, 2022) [...]
## 1.19.10893 (October 16, 2022) [...]
## 1.18.10692 (September 30, 2022) [...]
## 1.17.10641 (September 26, 2022) [...]
## 1.15.10535 (September 14, 2022) [...]
## 1.14.10471 (September 7, 2022) [...]
## 1.13.10390 (August 30, 2022) [...]
## 1.13.10378 (August 29, 2022) [...]
## 1.13.10301 (August 16, 2022) [...]
## 1.13.10239 (August 11, 2022) [...]
## 1.12.10140 (August 4, 2022) [...]
## 1.12.10040 (July 26, 2022) [...]
## 1.12.10022 (July 25, 2022) [...]
## 1.12.9985 (July 20, 2022) [...]
## 1.11.9762 (July 1, 2022) [...]
## 1.11.9761 (June 29, 2022) [...]
## 1.10.9721 (June 25, 2022) [...]
## 1.10.9716 (June 25, 2022) [...]
## 1.9.9585 (June 7, 2022) [...]
## 1.9.9479 (May 25, 2022) [...]
## 1.9.9277 (April 29, 2022) [...]
## 1.8.8970 (March 23, 2022) [...]
## 1.7.8766 (March 8, 2022) [...]
## 1.7.8717 (March 4, 2022) [...]
## 1.7.8637 (February 26, 2022) [...]
## 1.7.8627 (February 25, 2022) [...]
## 1.6.8588 (February 19, 2022) [...]
## 1.6.8479 (February 11, 2022) [...]
## 1.6.8448 (February 10, 2022) [...]
## 1.6.8324 (January 28, 2022) [...]
## 1.5.8292 (January 25, 2022) [...]
## 1.5.8280 (January 24, 2022) [...]
## 1.5.8204 (January 17, 2022) preview [...]
## 1.4.8059 (December 20, 2021) preview [...]
## 1.4.8033 (December 17, 2021) preview [...]
## 1.4.7597 (September 30, 2021) preview [...]
## 1.4.7534 (September 21, 2021) preview [...]
## 1.4.7520 (September 19, 2021) preview [...]
## 1.4.7494 (September 15, 2021) preview [...]
## 1.4.7449 (September 7, 2021) preview [...]
## 1.4.7295 (August 17, 2021) preview [...]
## 1.4.7254 (August 15, 2021) preview [...]
## 1.4.6982 (July 15, 2021) preview [...]
## 1.4.6842 (June 22, 2021) preview [...]
## 1.4.6822 (June 19, 2021) preview [...]
## 1.4.6762 (June 07, 2021) preview [...]
## 1.3.6645 (May 25, 2021) preview [...]
## 1.3.6632 (May 21, 2021) preview [...]
## 1.3.6616 (May 21, 2021) preview [...]
## 1.2.6549 (May 12, 2021) preview [...]
## 1.2.6469 (April 24, 2021) preview [...]
## 1.2.6305 (April 04, 2021) preview [...]
## 1.2.6273 (March 30, 2021) preview [...]
## 1.2.6177 (March 17, 2021) preview [...]
## 1.2.6021 (Feb 17, 2021) preview [...]
## 1.2.5988 (Feb 10, 2021) preview [...]
## 1.2.5973 (Feb 08, 2021) preview [...]
## 1.2.5931 (Jan 31, 2021) preview [...]
## 1.2.5887 (Jan 23, 2021) preview [...]
## 1.2.5843 (Jan 18, 2021) preview [...]
## 1.2.5783 (Jan 04, 2021) preview [...]
## 1.1.5686 (Dec 23, 2020) preview [...]
## 1.1.5620 (Dec 12, 2020) preview [...]
## 1.1.5595 (Dec 04, 2020) preview [...]
## 1.1.5532 (Nov 21, 2020) preview [...]
## 1.0.5403 (Oct 28, 2020) preview [...]
## 1.0.5342 (Oct 20, 2020) preview [...]
## 1.0.5264 (Sep 30, 2020) preview [...]
## 1.0.5229 (Sep 22, 2020) preview [...]
## 1.0.5153 (Aug 28, 2020) preview [...]
## 1.0.5087 (Aug 17, 2020) preview [...]
## 1.0.5044 (Aug 11, 2020) preview [...]
## 1.0.5029 (Aug 07, 2020) preview [...]
## 1.0.5015 (Aug 06, 2020) preview [...]
## 1.0.4975 (July 29, 2020) preview [...]
## 1.0.4934 (July 19, 2020) preview [...]
## 1.0.4908 (July 13, 2020) preview [...]
## 1.0.4698 (May 19, 2020) preview [...]
## 1.0.4666 (May 06, 2020) preview [...]
## 1.0.4654 (May 05, 2020) preview [...]
## 1.0.4608 (April 17, 2020) preview [...]
## 1.0.4394 (January 23, 2020) preview [...]
## 1.0.4277 (December 10, 2019) preview [...]
## 1.0.4229 (November 22, 2019) preview [...]
## 1.0.4187 (November 10, 2019) preview [...]
## 1.0.4168 (November 4, 2019) preview [...]
## 1.0.4145 (October 24, 2019) preview [...]
## 1.0.4009 (September 23, 2019) preview [...]
## 1.0.3951 (September 9, 2019) preview [...]
## 1.0.3936 (September 5, 2019) preview [...]
## 1.0.3774 (August 1, 2019) preview [...]
## 1.0.3748 (July 24, 2019) preview [...]
## 1.0.3703 (July 17, 2019) preview [...]
## 1.0.3645 (July 11, 2019) preview [...]
## 1.0.3603 (July 8, 2019) preview [...]
## 1.0.3593 (July 5, 2019) preview [...]
## 1.0.3574 (July 2, 2019) preview [...]
## 1.0.3547 (June 27, 2019) preview [...]
## 1.0.3525 (June 24, 2019) preview [...]
## 1.0.3507 (June 22, 2019) preview [...]
## 1.0.3483 (June 17, 2019) preview [...]
## 1.0.3471 (June 12, 2019) preview [...]
## 1.0.3435 (May 28, 2019) preview [...]
## 1.0.3428 (May 27, 2019) preview [...]
## 1.0.3386 (May 9, 2019) preview [...]
## 1.0.3348 (Apr 23, 2019) preview [...]
## 1.0.3241 (Mar 4, 2019) preview [...]
## 1.0.3230 (Feb 27, 2019) preview [...]
## 1.0.3202 (Feb 20, 2019) preview [...]
## 1.0.3185 (Feb 14, 2019) preview [...]
## 1.0.3174 (Feb 12, 2019) preview [...]
## 1.0.3058 (Dec 30, 2018) preview [...]
## 1.0.3031 (Dec 3, 2018) preview [...]
## 1.0.3003 (Nov 26, 2018) preview [...]
## 1.0.2930 (Nov 3, 2018) preview [...]
## 1.0.2915 (Oct 30, 2018) preview [...]
## 1.0.2895 (Oct 23, 2018) preview [...]
## 1.0.2802 (Oct 11, 2018) preview [...]
## 1.0.2765 (Oct 8, 2018) preview [...]
## 1.0.2738 (Oct 3, 2018) preview [...]
## 1.0.2681 (Sep 27, 2018) preview [...]
## 1.0.2590 (Sep 14, 2018) preview [...]

