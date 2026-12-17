import { INITIAL_VIEWPORTS } from 'storybook/viewport';
import '../src/styles/globals.css';

// Each side of the phone/desktop line (Tailwind `sm`, 640px), for stories that switch layout there,
// and the desktop widths between it and 1440.
const SM_EDGE_VIEWPORTS = {
  below_sm: { name: 'Below sm (639)', styles: { width: '639px', height: '900px' }, type: 'tablet' },
  at_sm: { name: 'At sm (640)', styles: { width: '640px', height: '900px' }, type: 'tablet' },
  half_laptop: { name: 'Half a laptop (744)', styles: { width: '744px', height: '900px' }, type: 'tablet' },
  laptop: { name: 'Small laptop (1024)', styles: { width: '1024px', height: '768px' }, type: 'desktop' },
  laptop_720: { name: 'Low laptop (1280x720)', styles: { width: '1280px', height: '720px' }, type: 'desktop' },
  desktop: { name: 'Desktop (1440)', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
};

const preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo'
    },
    viewport: {
      options: { ...INITIAL_VIEWPORTS, ...SM_EDGE_VIEWPORTS },
    },
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/',
        query: {},
      },
    },
    layout: 'centered',
  },
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    viewport: { value: 'mobile1', isRotated: false },
    theme: 'light',
  },
  decorators: [
    (Story, context) => {
      if (typeof document !== 'undefined') {
        const is_dark = context.globals.theme === 'dark';
        document.documentElement.classList.toggle('dark', is_dark);
        document.documentElement.style.colorScheme = is_dark ? 'dark' : 'light';
      }
      const description = context.parameters?.description;

      return (
        <div>
          {description && (
            <div className="px-4 py-2 mb-2 bg-sky-50 border-b border-sky-600 text-sm leading-relaxed text-slate-700">
              <span className='font-semibold'>Description: </span>{description}
            </div>
          )}
          <Story />
        </div>
      );
    },
  ],
};

export default preview;
