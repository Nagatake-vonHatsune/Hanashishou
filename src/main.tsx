import { render } from 'preact';
import { App } from './app/App';
import './styles.css';
import { startOutbox } from './feedback/sheet';

render(<App />, document.getElementById('app')!);
// ⚑ reports saved while offline go out now and whenever the device is back online.
startOutbox();
