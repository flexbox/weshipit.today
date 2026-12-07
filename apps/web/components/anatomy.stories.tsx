import type { Meta, StoryObj } from '@storybook/react';
// Global in the app (pages/_app.tsx): the figures need them here too.
import './anatomy/kit/iso.css';
import './anatomy/figure.css';
import './anatomy/cng/cng-figure.css';
import './anatomy/dev-menu/dev-menu-figure.css';
import './anatomy/expo/expo-figure.css';
import './anatomy/hermes/hermes-figure.css';
import './anatomy/metro/metro-figure.css';
import { AnimatedAnatomyFigure } from './anatomy/animated-component/animated-component-figure';
import { BridgeAnatomyFigure } from './anatomy/bridge/bridge-figure';
import { CodegenAnatomyFigure } from './anatomy/codegen/codegen-figure';
import { CommunicationAnatomyFigure } from './anatomy/communication-layer/communication-layer-figure';
import { CngAnatomyFigure } from './anatomy/cng/cng-figure';
import { CoreComponentsAnatomyFigure } from './anatomy/core-components/core-components-figure';
import { DevMenuAnatomyFigure } from './anatomy/dev-menu/dev-menu-figure';
import { DevBuildAnatomyFigure } from './anatomy/development-build/development-build-figure';
import { EasAnatomyFigure } from './anatomy/eas/eas-figure';
import { ExpoAnatomyFigure } from './anatomy/expo/expo-figure';
import { ExpoRouterAnatomyFigure } from './anatomy/expo-router/expo-router-figure';
import { FabricAnatomyFigure } from './anatomy/fabric/fabric-figure';
import { FastRefreshAnatomyFigure } from './anatomy/fast-refresh/fast-refresh-figure';
import { FlatListAnatomyFigure } from './anatomy/flatlist/flatlist-figure';
import { FlexboxAnatomyFigure } from './anatomy/flexbox/flexbox-figure';
import { HermesAnatomyFigure } from './anatomy/hermes/hermes-figure';
import { HostPlatformAnatomyFigure } from './anatomy/host-platform/host-platform-figure';
import { BundleAnatomyFigure } from './anatomy/javascript-bundle/javascript-bundle-figure';
import { RuntimeAnatomyFigure } from './anatomy/javascript-runtime/javascript-runtime-figure';
import { JsThreadAnatomyFigure } from './anatomy/javascript-thread/javascript-thread-figure';
import { JsiAnatomyFigure } from './anatomy/jsi/jsi-figure';
import { JsxAnatomyFigure } from './anatomy/jsx/jsx-figure';
import { KeysAnatomyFigure } from './anatomy/keys/keys-figure';
import { ArchitectureAnatomyFigure } from './anatomy/legacy-vs-new-architecture/legacy-vs-new-architecture-figure';
import { MetroAnatomyFigure } from './anatomy/metro/metro-figure';
import { NativeModuleAnatomyFigure } from './anatomy/native-module/native-module-figure';
import { OtaAnatomyFigure } from './anatomy/ota/ota-figure';
import { PlatformAnatomyFigure } from './anatomy/platform-specific-code/platform-specific-code-figure';
import { PropsStateAnatomyFigure } from './anatomy/props-and-state/props-and-state-figure';
import { ElementsAnatomyFigure } from './anatomy/react-elements/react-elements-figure';
import { ReactNavigationAnatomyFigure } from './anatomy/react-navigation/react-navigation-figure';
import { ReanimatedAnatomyFigure } from './anatomy/reanimated/reanimated-figure';
import { RefsAnatomyFigure } from './anatomy/refs/refs-figure';
import { SafeAreaAnatomyFigure } from './anatomy/safe-area/safe-area-figure';
import { StyleSheetAnatomyFigure } from './anatomy/stylesheet/stylesheet-figure';
import { TurboModulesAnatomyFigure } from './anatomy/turbomodules/turbomodules-figure';
import { UiThreadAnatomyFigure } from './anatomy/ui-thread/ui-thread-figure';
import { ViewAnatomyFigure } from './anatomy/view-component/view-component-figure';
import { WorkletAnatomyFigure } from './anatomy/worklet/worklet-figure';
import { YogaAnatomyFigure } from './anatomy/yoga/yoga-figure';

/**
 * The interactive isometric figures of the React Native glossary, one per
 * term (the story name is the term slug, as in glossary-figures.tsx). Each
 * one animates on its own and reacts to hover and clicks.
 */
const meta: Meta = {
  parameters: { layout: 'padded' },
  title: 'Animations/Anatomy',
};
export default meta;
type Story = StoryObj;

export const AnimatedComponent: Story = {
  name: 'animated-component',
  render: () => <AnimatedAnatomyFigure />,
};

export const Bridge: Story = {
  name: 'bridge',
  render: () => <BridgeAnatomyFigure />,
};

export const Codegen: Story = {
  name: 'codegen',
  render: () => <CodegenAnatomyFigure />,
};

export const CommunicationLayer: Story = {
  name: 'communication-layer',
  render: () => <CommunicationAnatomyFigure />,
};

export const ContinuousNativeGeneration: Story = {
  name: 'continuous-native-generation',
  render: () => <CngAnatomyFigure />,
};

export const CoreComponents: Story = {
  name: 'core-components',
  render: () => <CoreComponentsAnatomyFigure />,
};

export const DevMenu: Story = {
  name: 'dev-menu',
  render: () => <DevMenuAnatomyFigure />,
};

export const DevelopmentBuild: Story = {
  name: 'development-build',
  render: () => <DevBuildAnatomyFigure />,
};

export const Eas: Story = {
  name: 'eas',
  render: () => <EasAnatomyFigure />,
};

export const Expo: Story = {
  name: 'expo',
  render: () => <ExpoAnatomyFigure />,
};

export const ExpoRouter: Story = {
  name: 'expo-router',
  render: () => <ExpoRouterAnatomyFigure />,
};

export const FabricRenderer: Story = {
  name: 'fabric-renderer',
  render: () => <FabricAnatomyFigure />,
};

export const FastRefresh: Story = {
  name: 'fast-refresh',
  render: () => <FastRefreshAnatomyFigure />,
};

export const Flatlist: Story = {
  name: 'flatlist',
  render: () => <FlatListAnatomyFigure />,
};

export const Flexbox: Story = {
  name: 'flexbox',
  render: () => <FlexboxAnatomyFigure />,
};

export const Hermes: Story = {
  name: 'hermes',
  render: () => <HermesAnatomyFigure />,
};

export const HostPlatform: Story = {
  name: 'host-platform',
  render: () => <HostPlatformAnatomyFigure />,
};

export const JavascriptBundle: Story = {
  name: 'javascript-bundle',
  render: () => <BundleAnatomyFigure />,
};

export const JavascriptRuntime: Story = {
  name: 'javascript-runtime',
  render: () => <RuntimeAnatomyFigure />,
};

export const JavascriptThread: Story = {
  name: 'javascript-thread',
  render: () => <JsThreadAnatomyFigure />,
};

export const Jsi: Story = {
  name: 'jsi',
  render: () => <JsiAnatomyFigure />,
};

export const Jsx: Story = {
  name: 'jsx',
  render: () => <JsxAnatomyFigure />,
};

export const Keys: Story = {
  name: 'keys',
  render: () => <KeysAnatomyFigure />,
};

export const LegacyVsNewArchitecture: Story = {
  name: 'legacy-vs-new-architecture',
  render: () => <ArchitectureAnatomyFigure />,
};

export const Metro: Story = {
  name: 'metro',
  render: () => <MetroAnatomyFigure />,
};

export const NativeModule: Story = {
  name: 'native-module',
  render: () => <NativeModuleAnatomyFigure />,
};

export const OverTheAirUpdate: Story = {
  name: 'over-the-air-update',
  render: () => <OtaAnatomyFigure />,
};

export const PlatformSpecificCode: Story = {
  name: 'platform-specific-code',
  render: () => <PlatformAnatomyFigure />,
};

export const PropsAndState: Story = {
  name: 'props-and-state',
  render: () => <PropsStateAnatomyFigure />,
};

export const ReactElements: Story = {
  name: 'react-elements',
  render: () => <ElementsAnatomyFigure />,
};

export const ReactNavigation: Story = {
  name: 'react-navigation',
  render: () => <ReactNavigationAnatomyFigure />,
};

export const Reanimated: Story = {
  name: 'reanimated',
  render: () => <ReanimatedAnatomyFigure />,
};

export const Refs: Story = {
  name: 'refs',
  render: () => <RefsAnatomyFigure />,
};

export const SafeArea: Story = {
  name: 'safe-area',
  render: () => <SafeAreaAnatomyFigure />,
};

export const Stylesheet: Story = {
  name: 'stylesheet',
  render: () => <StyleSheetAnatomyFigure />,
};

export const Turbomodules: Story = {
  name: 'turbomodules',
  render: () => <TurboModulesAnatomyFigure />,
};

export const UiThreadMainThread: Story = {
  name: 'ui-thread-main-thread',
  render: () => <UiThreadAnatomyFigure />,
};

export const ViewComponent: Story = {
  name: 'view-component',
  render: () => <ViewAnatomyFigure />,
};

export const Worklet: Story = {
  name: 'worklet',
  render: () => <WorkletAnatomyFigure />,
};

export const Yoga: Story = {
  name: 'yoga',
  render: () => <YogaAnatomyFigure />,
};
