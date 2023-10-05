# Core package for ClipCraft

## Install
> Before your start, generate PERSONAL ACCESS TOKEN here [https://github.com/settings/tokens]
> with write:packages SCOPE
>
> Open your global `.npmrc` with terminal command `code ~/.npmrc` and add `//npm.pkg.github.com/:_authToken=<PERSONAL ACCESS TOKEN>`

1. Create file `.npmrc` in the root of the project with given contents:
```
@dream-team-horns-and-hooves:registry=https://npm.pkg.github.com
```

2. Run `npm install @dream-team-horns-and-hooves/core`

## Development and Publishing
1. Create file `.npmrc` in the root of the project with given contents:
```
@dream-team-horns-and-hooves:registry=https://npm.pkg.github.com
```
2. Login: `npm login --scope=@dream-team-horns-and-hooves --registry=https://npm.pkg.github.com`
> Username: USERNAME - with small letters
> Password: TOKEN - PERSONAL ACCESS TOKEN
> Email: EMAIL

3. Publish: `npm publish`