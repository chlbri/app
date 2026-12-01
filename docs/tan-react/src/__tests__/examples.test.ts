import { interpret } from '@bemedev/app';
import { describe, expect, test } from 'vite-plus/test';

import { createAtmService } from '../routes/machines/atm/-service';
import { createAuthService } from '../routes/machines/auth/-service';
import { createCharacterService } from '../routes/machines/character/-service';
import { createCheckoutService } from '../routes/machines/checkout/-service';
import { coffeeMachine } from '../routes/machines/coffee/-machine';
import { createCoffeeService } from '../routes/machines/coffee/-service';
import { createDeskLampService } from '../routes/machines/desk-lamp/-service';
import { createDoorLockService } from '../routes/machines/door-lock/-service';
import { createElevatorService } from '../routes/machines/elevator/-service';
import { createGarageDoorService } from '../routes/machines/garage-door/-service';
import { createKanbanService } from '../routes/machines/kanban/-service';
import { createMediaPlayerService } from '../routes/machines/media-player/-service';
import { createNetworkService } from '../routes/machines/network/-service';
import { createOrderService } from '../routes/machines/order/-service';
import { pomodoroMachine } from '../routes/machines/pomodoro/-machine';
import { createPomodoroService } from '../routes/machines/pomodoro/-service';
import { createRocketService } from '../routes/machines/rocket/-service';
import { createThermostatService } from '../routes/machines/thermostat/-service';
import { createTrafficLightService } from '../routes/machines/traffic-light/-service';
import { createVendingService } from '../routes/machines/vending/-service';
import { createWashingService } from '../routes/machines/washing/-service';
import { createWizardService } from '../routes/machines/wizard/-service';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const start = <S extends { start: () => void; stop: () => void }>(service: S) => {
  service.start();
  return service;
};

describe('#01 => traffic light', () => {
  test('cycles manually and enters the emergency branch', () => {
    const service = start(createTrafficLightService());
    expect(service.value).toBe('red');
    service.send('NEXT');
    expect(service.value).toBe('redAmber');
    service.send('EMERGENCY');
    expect(service.value).toBe('flashingOn');
    service.send('RECOVER');
    expect(service.value).toBe('red');
    expect(service.context.switches).toBe(1);
    expect(service.context.emergencies).toBe(1);
    service.stop();
  });
});

describe('#02 => vending machine', () => {
  test('guards the price and dispenses after a delay', async () => {
    const service = start(createVendingService());
    service.send({ type: 'INSERT', payload: 2 });
    expect(service.value).toBe('credited');
    expect(service.context.credit).toBe(2);
    service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
    expect(service.value).toBe('dispensing');
    expect(service.context.product).toBe('Cola');
    await wait(1_400);
    expect(service.value).toBe('idle');
    expect(service.context.purchases).toBe(1);
    service.stop();
  });
});

describe('#03 => coffee machine', () => {
  test('nests the brew journey and cancels the whole parent', () => {
    const service = start(createCoffeeService());
    service.send('ESPRESSO');
    expect(service.value).toEqual({ brewing: 'grinding' });
    service.send('CANCEL');
    expect(service.value).toBe('ready');
    expect(service.context.cup).toBe('empty');
    expect(service.context.shakes).toBe(1);
    service.stop();
  });

  test('drinks the cup, retires it, then returns it empty', async () => {
    const machine = coffeeMachine.provideOptions(() => ({
      delays: { GRIND: 10, EXTRACT: 10, POUR: 10, RETURN: 40 },
    }));
    const service = start(
      interpret(machine, {
        context: {
          recipe: 'none',
          cup: 'empty',
          cupTone: 'dark',
          shakes: 0,
          water: 4,
          beans: 4,
          cups: 0,
          message: '',
        },
      }),
    );

    service.send('LATTE');
    expect(service.context.cupTone).toBe('light');

    await wait(120);
    expect(service.value).toBe('ready');
    expect(service.context.cup).toBe('full');
    expect(service.context.cups).toBe(1);

    service.send('DRINK');
    expect(service.value).toBe('drinking');
    expect(service.context.cup).toBe('none');

    await wait(120);
    expect(service.value).toBe('ready');
    expect(service.context.cup).toBe('empty');
    service.stop();
  });
});

describe('#04 => ATM', () => {
  test('opens on the correct PIN and stages a withdrawal', () => {
    const service = start(createAtmService());
    service.send('INSERT_CARD');
    expect(service.value).toBe('authenticating');
    service.send({ type: 'PIN', payload: 1984 });
    expect(service.value).toBe('menu');
    service.send({ type: 'WITHDRAW', payload: 40 });
    expect(service.value).toBe('dispensing');
    expect(service.context.amount).toBe(40);
    service.stop();
  });

  test('resets the terminal after three wrong PINs', () => {
    const service = start(createAtmService());
    service.send('INSERT_CARD');
    service.send({ type: 'PIN', payload: 0 });
    service.send({ type: 'PIN', payload: 0 });
    service.send({ type: 'PIN', payload: 0 });
    expect(service.value).toBe('locked');
    expect(service.context.attempts).toBe(3);
    service.send('RESET');
    expect(service.value).toBe('idle');
    expect(service.context.attempts).toBe(0);
    expect(service.context.message).toContain('Terminal reset');
    service.stop();
  });
});

describe('#05 => elevator', () => {
  test('moves up and opens the doors after the arrival delay', async () => {
    const service = start(createElevatorService());
    service.send({ type: 'CALL', payload: 3 });
    expect(service.value).toBe('movingUp');
    await wait(1_500);
    expect(service.value).toBe('doorsOpen');
    expect(service.context.floor).toBe(3);
    service.stop();
  });
});

describe('#06 => thermostat', () => {
  test('settles the room through a delayed transition', async () => {
    const service = start(createThermostatService());
    service.send('HEAT');
    expect(service.value).toBe('heating');
    await wait(3_100);
    expect(service.value).toBe('idle');
    expect(service.context.current).toBe(service.context.target);
    service.stop();
  });
});

describe('#07 => garage door', () => {
  test('reverses mid-flight and arrives after the delay', async () => {
    const service = start(createGarageDoorService());
    expect(service.value).toBe('closed');
    service.send('OPEN');
    expect(service.value).toBe('opening');
    service.send('CLOSE');
    expect(service.value).toBe('closing');
    service.send('OPEN');
    expect(service.value).toBe('opening');
    await wait(1_700);
    expect(service.value).toBe('opened');
    expect(service.context.opens).toBe(1);
    service.stop();
  });
});

describe('#08 => authentication', () => {
  test('waits in signingIn and retries after a failure', () => {
    const service = start(createAuthService());
    service.send({ type: 'LOGIN', payload: 'bri@beme.dev' });
    expect(service.value).toBe('signingIn');
    service.send('FAILURE');
    expect(service.value).toBe('error');
    service.send('RETRY');
    expect(service.value).toBe('signingIn');
    service.send('SUCCESS');
    expect(service.value).toBe('signedIn');
    service.stop();
  });
});

describe('#09 => checkout', () => {
  test('walks the funnel and confirms the payment', async () => {
    const service = start(createCheckoutService());
    service.send({ type: 'ADD', payload: 20 });
    expect(service.context.items).toBe(1);
    service.send('NEXT');
    expect(service.value).toBe('shipping');
    service.send('NEXT');
    expect(service.value).toBe('payment');
    service.send('PAY');
    expect(service.value).toBe('processing');
    await wait(1_700);
    expect(service.value).toBe('success');
    expect(service.context.receipt).toContain('ORDER-');
    service.stop();
  });
});

describe('#10 => media player', () => {
  test('models transport as states', () => {
    const service = start(createMediaPlayerService());
    service.send('PLAY');
    expect(service.value).toBe('playing');
    service.send('PAUSE');
    expect(service.value).toBe('paused');
    service.send('PLAY');
    expect(service.value).toBe('playing');
    service.send('STOP');
    expect(service.value).toBe('stopped');
    service.stop();
  });
});

describe('#11 => rocket', () => {
  test('counts down through delayed self-transitions', async () => {
    const service = start(createRocketService());
    service.send('PREFLIGHT');
    expect(service.value).toBe('preflight');
    await wait(1_600);
    expect(service.value).toBe('countdown');
    await wait(1_000);
    expect(service.context.countdown).toBeLessThan(10);
    service.stop();
  });
});

describe('#12 => character', () => {
  test('inherits HIT from alive and dies on the lethal branch', async () => {
    const service = start(createCharacterService());
    service.send('ATTACK');
    expect(service.value).toEqual({ alive: 'attacking' });
    await wait(950);
    expect(service.context.xp).toBe(25);
    service.send('REFILL');
    expect(service.context.stamina).toBe(100);
    expect(service.context.hp).toBe(100);
    service.send('HIT');
    service.send('HIT');
    service.send('HIT');
    service.send('HIT');
    expect(service.context.hp).toBe(20);
    service.send('HIT');
    expect(service.value).toBe('dead');
    service.send('REVIVE');
    expect(service.value).toEqual({ alive: 'idle' });
    service.stop();
  });
});

describe('#13 => order fulfilment', () => {
  test('advances through every warehouse state', () => {
    const service = start(createOrderService());
    service.send('ADVANCE');
    expect(service.value).toBe('picking');
    service.send('ADVANCE');
    expect(service.value).toBe('packed');
    service.send('ADVANCE');
    expect(service.value).toBe('shipped');
    service.send('ADVANCE');
    expect(service.value).toBe('delivered');
    service.stop();
  });
});

describe('#14 => pomodoro', () => {
  test('counts focus ticks down and pauses as a state', async () => {
    const service = start(createPomodoroService());
    service.send('START');
    expect(service.value).toBe('focus');
    await wait(1_100);
    expect(service.context.remaining).toBeLessThan(25);
    service.send('PAUSE');
    expect(service.value).toBe('paused');
    service.send('RESUME');
    expect(service.value).toBe('focus');
    service.stop();
  });

  test('re-arms each tick and switches phase through always', async () => {
    const machine = pomodoroMachine.provideOptions(() => ({ delays: { TICK: 20 } }));
    const service = start(
      interpret(machine, {
        context: {
          remaining: 25,
          sessions: 0,
          totalFocus: 0,
          phase: 'idle',
          message: '',
        },
      }),
    );

    service.send('START');
    expect(service.value).toBe('focus');

    const deadline = Date.now() + 3_000;
    while (service.context.sessions < 1 && Date.now() < deadline) {
      await wait(10);
    }

    expect(service.context.sessions).toBe(1);
    expect(service.context.totalFocus).toBe(25);
    service.stop();
  });
});

describe('#15 => door lock', () => {
  const press = (
    service: ReturnType<typeof createDoorLockService>,
    keys: string,
  ) => {
    for (const key of keys) service.send({ type: 'PRESS', payload: key });
    service.send({ type: 'PRESS', payload: '#' });
  };

  test('rejects a wrong code and accepts the secret', () => {
    const service = start(createDoorLockService());

    press(service, '0000');
    expect(service.value).toBe('locked');
    expect(service.context.attempts).toBe(1);
    expect(service.context.lastCode).toBe('0000');

    press(service, '1984');
    expect(service.value).toBe('unlocked');
    expect(service.context.entry).toBe('');
    expect(service.context.lastCode).toBe('1984');

    service.send('OPEN');
    expect(service.value).toBe('opened');
    service.stop();
  });

  test('only locks after the door is closed', () => {
    const service = start(createDoorLockService());

    press(service, '1984');
    service.send('OPEN');
    expect(service.value).toBe('opened');

    service.send('LOCK');
    expect(service.value).toBe('opened');
    expect(service.context.message).toContain('Close the door');

    service.send('CLOSE');
    expect(service.value).toBe('unlocked');
    service.send('LOCK');
    expect(service.value).toBe('locked');
    service.stop();
  });

  test('clears the entry buffer and locks out after three failures', () => {
    const service = start(createDoorLockService());

    service.send({ type: 'PRESS', payload: '1' });
    service.send({ type: 'PRESS', payload: '9' });
    expect(service.context.entry).toBe('19');
    service.send({ type: 'PRESS', payload: '*' });
    expect(service.context.entry).toBe('');

    press(service, '0000');
    expect(service.context.attempts).toBe(1);
    press(service, '0000');
    expect(service.context.attempts).toBe(2);
    press(service, '0000');
    expect(service.value).toBe('alarm');
    expect(service.context.entry).toBe('');

    service.send('RESET');
    expect(service.value).toBe('locked');
    expect(service.context.attempts).toBe(0);
    expect(service.context.entry).toBe('');
    service.stop();
  });
});

describe('#16 => network', () => {
  test('completes the handshake and pings the link', () => {
    const service = start(createNetworkService());
    service.send('CONNECT');
    expect(service.value).toBe('connecting');
    service.send('SUCCESS');
    expect(service.value).toBe('online');
    service.send('PING');
    expect(service.context.packets).toBe(1);
    service.send('DISCONNECT');
    expect(service.value).toBe('offline');
    service.stop();
  });
});

describe('#17 => washing machine', () => {
  test('runs the wash and rinse phases in order', async () => {
    const service = start(createWashingService());
    service.send('START');
    expect(service.value).toBe('washing');
    await wait(2_100);
    expect(service.value).toBe('rinsing');
    service.stop();
  });
});

describe('#18 => form wizard', () => {
  test('guards each step and submits only from review', () => {
    const service = start(createWizardService());
    service.send('NEXT');
    expect(service.value).toBe('step1');
    service.send({ type: 'SET_NAME', payload: 'Bri' });
    service.send('NEXT');
    expect(service.value).toBe('step2');
    service.send({ type: 'SET_EMAIL', payload: 'bri@beme.dev' });
    service.send('NEXT');
    expect(service.value).toBe('step3');
    service.send({ type: 'SET_ROLE', payload: 'Architect' });
    service.send('NEXT');
    expect(service.value).toBe('review');
    service.send('SUBMIT');
    expect(service.value).toBe('submitted');
    service.stop();
  });
});

describe('#19 => desk lamp', () => {
  test('cycles through all five brightness states with one event', () => {
    const service = start(createDeskLampService());
    expect(service.value).toBe('off');
    service.send('TOGGLE');
    expect(service.value).toBe('low');
    expect(service.context.level).toBe(1);
    service.send('TOGGLE');
    expect(service.value).toBe('medium');
    expect(service.context.level).toBe(2);
    service.send('TOGGLE');
    expect(service.value).toBe('high');
    expect(service.context.level).toBe(3);
    service.send('TOGGLE');
    expect(service.value).toBe('max');
    expect(service.context.level).toBe(4);
    service.send('TOGGLE');
    expect(service.value).toBe('off');
    expect(service.context.level).toBe(0);
    expect(service.context.switches).toBe(5);
    service.stop();
  });

  test('turns off directly from a lit position', () => {
    const service = start(createDeskLampService());
    service.send('TOGGLE');
    expect(service.value).toBe('low');
    service.send('OFF');
    expect(service.value).toBe('off');
    service.stop();
  });
});

describe('#20 => kanban ticket', () => {
  test('blocks, reviews and approves in order', () => {
    const service = start(createKanbanService());
    service.send('START');
    expect(service.value).toBe('inProgress');
    service.send('BLOCK');
    expect(service.value).toBe('blocked');
    service.send('UNBLOCK');
    expect(service.value).toBe('inProgress');
    service.send('REVIEW');
    expect(service.value).toBe('inReview');
    service.send('APPROVE');
    expect(service.value).toBe('done');
    service.stop();
  });
});
