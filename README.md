# Development Guide

### Concept

- User will click menu on "Left Sidebar Menu"
- User will see the related UI from page folder
- User will use the feature the from feature folder via UI

- will create new menu under `src/navigation/leftMenu.js`
- will develop feature in `src/features` folder
- will develop UI under `src/pages` folder

> One menu will refer to one page folder
> One page folder will refer to one features folder
>
> There are no direct API calls in UI level. Any of data or state will subscribe from state (feature folder)

---

## When you need to create new page

- Create new folder under src/pages/`pageName`
- When implement new page:
  - Start with `<PageLayout> <PageLayout/>`
  - use `<SessionBox><SessionBox/>` under `<PageLayout>` component

## When you need to create new sub page or dialog box

- Create new file under src/pages/`pageName`/`subPageORDialog.js`

## When you need to create new feature folder

- Create new folder under src/features/`featureName` with following structure
  - `ActionName`.js ~ will store all the action here
  - `ReducerName`.js ~ will store all state management here
  - index.js ~ will export both action and states by using name as `useFeatureName`

## When you need to create new menu link

- Go to `src/navigation` folder
- Create new menu item using `<MenuItem>` component
- Add new route in `src/config` folder
- Integrate 'Role Schema'


## Deployment
> ⚠️ Need to add your laptop ssh public key to related servers before you run following commend.
- Development: `npm run deploy:dev`
- Staging: `npm run deploy:staging`
- Production: `npm run deploy:prod`
