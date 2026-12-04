import TypeScriptLogo from './typescript-logo';
import AndroidLogo from './android-logo';
import ReactNativeLogo from './react-native-logo';
import IosLogo from './ios-logo';
import StorybookLogo from './storybook-logo';
import ExpoLogo from './expo-logo';
import TanstackLogo from './tanstack-logo';

export function AvengerStack() {
  return (
    <div className="m-auto mt-12 max-w-3xl text-center">
      <div className="grid grid-cols-2 gap-x-2 gap-y-6 sm:grid-cols-4 md:gap-4">
        <div>
          <TypeScriptLogo />
          <p className="px-2 py-2 font-bold text-neutral-950 dark:text-neutral-100">
            Typescript
          </p>
        </div>
        <div>
          <AndroidLogo />
          <p className="px-2 py-2 font-bold text-neutral-950 dark:text-neutral-100">
            Android
          </p>
        </div>
        <div>
          <ReactNativeLogo />
          <p className="px-2 py-2 font-bold text-neutral-950 dark:text-neutral-100">
            React Native
          </p>
        </div>
        <div>
          <IosLogo />
          <p className="px-2 py-2 font-bold text-neutral-950 dark:text-neutral-100">
            iOS
          </p>
        </div>
        <div>
          <StorybookLogo />
          <p className="px-2 py-2 font-bold text-neutral-950 dark:text-neutral-100">
            Storybook
          </p>
        </div>
        <div>
          <ExpoLogo />
          <p className="px-2 py-2 font-bold text-neutral-950 dark:text-neutral-100">
            Expo
          </p>
        </div>
        <div>
          <img
            className="m-auto h-12"
            src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/graphql/graphql-plain.svg"
            alt="Logo of GraphQL in svg format"
          />
          <p className="px-2 py-2 font-bold text-neutral-950 dark:text-neutral-100">
            GraphQL
          </p>
        </div>
        <div>
          <TanstackLogo />
          <p className="px-2 py-2 font-bold text-neutral-950 dark:text-neutral-100">
            TanStack
          </p>
        </div>
      </div>
    </div>
  );
}
