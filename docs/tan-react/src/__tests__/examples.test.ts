import { interpret } from '@bemedev/app';
import { CoffeeMachine } from '@bemedev/machines/coffee';
import { PomodoroMachine } from '@bemedev/machines/pomodoro';
import { describe, expect, test } from 'vite-plus/test';

import { createAtmService } from '../routes/machines/atm/-service';
import { createAuthService } from '../routes/machines/auth/-service';
import { createCharacterService } from '../routes/machines/character/-service';
import { createCheckoutService } from '../routes/machines/checkout/-service';
import { createCoffeeService } from '../routes/machines/coffee/-service';
import { createDeskLampService } from '../routes/machines/desk-lamp/-service';
import { createDoorLockService } from '../routes/machines/door-lock/-service';
import { createElevatorService } from '../routes/machines/elevator/-service';
import { createGarageDoorService } from '../routes/machines/garage-door/-service';
import { createKanbanService } from '../routes/machines/kanban/-service';
import { createMediaPlayerService } from '../routes/machines/media-player/-service';
import { createNetworkService } from '../routes/machines/network/-service';
import { createOrderService } from '../routes/machines/order/-service';
import { createPomodoroService } from '../routes/machines/pomodoro/-service';
import { createRocketService } from '../routes/machines/rocket/-service';
import { createThermostatService } from '../routes/machines/thermostat/-service';
import { createTrafficLightService } from '../routes/machines/traffic-light/-service';
import { createVendingService } from '../routes/machines/vending/-service';
import { createWashingService } from '../routes/machines/washing/-service';
import { createWizardService } from '../routes/machines/wizard/-service';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('#01 => traffic light', () => {
  const service = createTrafficLightService();

  test('#01 => starts the service', service.start);
  test('#02 => initial value is red', () => expect(service.value).toBe('red'));
  test('#03 => sends NEXT', () => service.send('NEXT'));
  test('#04 => value is redAmber', () => expect(service.value).toBe('redAmber'));
  test('#05 => sends EMERGENCY', () => service.send('EMERGENCY'));
  test('#06 => value is flashingOn', () => expect(service.value).toBe('flashingOn'));
  test('#07 => sends RECOVER', () => service.send('RECOVER'));
  test('#08 => value returns to red', () => expect(service.value).toBe('red'));
  test('#09 => switches is 1', () => expect(service.context.switches).toBe(1));
  test('#10 => emergencies is 1', () => expect(service.context.emergencies).toBe(1));
  test('#11 => stops the service', service.stop);
});

describe('#02 => vending machine', () => {
  const service = createVendingService();

  test('#01 => starts the service', service.start);

  test('#02 => sends INSERT of 2', () =>
    service.send({ type: 'INSERT', payload: 2 }));

  test('#03 => value is credited', () => expect(service.value).toBe('credited'));
  test('#04 => credit is 2', () => expect(service.context.credit).toBe(2));

  test('#05 => sends SELECT Cola', () =>
    service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } }));

  test('#06 => value is dispensing', () => expect(service.value).toBe('dispensing'));
  test('#07 => product is Cola', () => expect(service.context.product).toBe('Cola'));
  test('#08 => waits for the delay', () => wait(1_400));

  test('#09 => value returns to credited', () =>
    expect(service.value).toBe('credited'));

  test('#10 => purchases is 1', () => expect(service.context.purchases).toBe(1));
  test('#11 => stops the service', service.stop);
});

describe('#03 => coffee machine', () => {
  describe('#01 => nests the brew journey and cancels the whole parent', () => {
    const service = createCoffeeService();

    test('#01 => starts the service', service.start);
    test('#02 => sends ESPRESSO', () => service.send('ESPRESSO'));

    test('#03 => value is brewing grinding', () =>
      expect(service.value).toEqual({ brewing: 'grinding' }));

    test('#04 => sends CANCEL', () => service.send('CANCEL'));
    test('#05 => value is ready', () => expect(service.value).toBe('ready'));
    test('#06 => cup is empty', () => expect(service.context.cup).toBe('empty'));
    test('#07 => shakes is 1', () => expect(service.context.shakes).toBe(1));
    test('#08 => stops the service', service.stop);
  });

  describe('#02 => drinks the cup, retires it, then returns it empty', () => {
    const machine = CoffeeMachine.provideOptions(() => ({
      delays: { GRIND: 10, EXTRACT: 10, POUR: 10, RETURN: 40 },
    }));
    const service = interpret(machine, {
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
    });

    test('#01 => starts the service', service.start);
    test('#02 => sends LATTE', () => service.send('LATTE'));

    test('#03 => cupTone is light', () =>
      expect(service.context.cupTone).toBe('light'));

    test('#04 => waits for the brew', () => wait(120));
    test('#05 => value is ready', () => expect(service.value).toBe('ready'));
    test('#06 => cup is full', () => expect(service.context.cup).toBe('full'));
    test('#07 => cups is 1', () => expect(service.context.cups).toBe(1));
    test('#08 => sends DRINK', () => service.send('DRINK'));
    test('#09 => value is drinking', () => expect(service.value).toBe('drinking'));
    test('#10 => cup is none', () => expect(service.context.cup).toBe('none'));
    test('#11 => waits for the return', () => wait(120));
    test('#12 => value returns to ready', () => expect(service.value).toBe('ready'));
    test('#13 => cup is empty', () => expect(service.context.cup).toBe('empty'));
    test('#14 => stops the service', service.stop);
  });
});

describe('#04 => ATM', () => {
  describe('#01 => opens on the correct PIN and stages a withdrawal', () => {
    const service = createAtmService();

    test('#01 => starts the service', service.start);
    test('#02 => sends INSERT_CARD', () => service.send('INSERT_CARD'));

    test('#03 => value is authenticating', () =>
      expect(service.value).toBe('authenticating'));

    test('#04 => sends PIN 1984', () =>
      service.send({ type: 'PIN', payload: 1984 }));

    test('#05 => value is menu', () => expect(service.value).toBe('menu'));

    test('#06 => sends WITHDRAW 40', () =>
      service.send({ type: 'WITHDRAW', payload: 40 }));

    test('#07 => value is dispensing', () =>
      expect(service.value).toBe('dispensing'));

    test('#08 => amount is 40', () => expect(service.context.amount).toBe(40));
    test('#09 => stops the service', service.stop);
  });

  describe('#02 => resets the terminal after three wrong PINs', () => {
    const service = createAtmService();

    test('#01 => starts the service', service.start);
    test('#02 => sends INSERT_CARD', () => service.send('INSERT_CARD'));

    test('#03 => sends first wrong PIN', () =>
      service.send({ type: 'PIN', payload: 0 }));

    test('#04 => sends second wrong PIN', () =>
      service.send({ type: 'PIN', payload: 0 }));

    test('#05 => sends third wrong PIN', () =>
      service.send({ type: 'PIN', payload: 0 }));

    test('#06 => value is locked', () => expect(service.value).toBe('locked'));
    test('#07 => attempts is 3', () => expect(service.context.attempts).toBe(3));
    test('#08 => sends RESET', () => service.send('RESET'));
    test('#09 => value is idle', () => expect(service.value).toBe('idle'));
    test('#10 => attempts is 0', () => expect(service.context.attempts).toBe(0));

    test('#11 => message mentions Terminal reset', () =>
      expect(service.context.message).toContain('Terminal reset'));

    test('#12 => stops the service', service.stop);
  });
});

describe('#05 => elevator', () => {
  const service = createElevatorService();

  test('#01 => starts the service', service.start);

  test('#02 => sends CALL to floor 3', () =>
    service.send({ type: 'CALL', payload: 3 }));

  test('#03 => value is movingUp', () => expect(service.value).toBe('movingUp'));
  test('#04 => waits for arrival', () => wait(1_500));
  test('#05 => value is doorsOpen', () => expect(service.value).toBe('doorsOpen'));
  test('#06 => floor is 3', () => expect(service.context.floor).toBe(3));
  test('#07 => stops the service', service.stop);
});

describe('#06 => thermostat', () => {
  const service = createThermostatService();

  test('#01 => starts the service', service.start);
  test('#02 => sends HEAT', () => service.send('HEAT'));
  test('#03 => value is heating', () => expect(service.value).toBe('heating'));
  test('#04 => waits to settle', () => wait(3_100));
  test('#05 => value is idle', () => expect(service.value).toBe('idle'));

  test('#06 => current equals target', () =>
    expect(service.context.current).toBe(service.context.target));

  test('#07 => stops the service', service.stop);
});

describe('#07 => garage door', () => {
  const service = createGarageDoorService();

  test('#01 => starts the service', service.start);
  test('#02 => initial value is closed', () => expect(service.value).toBe('closed'));
  test('#03 => sends OPEN', () => service.send('OPEN'));
  test('#04 => value is opening', () => expect(service.value).toBe('opening'));
  test('#05 => sends CLOSE', () => service.send('CLOSE'));
  test('#06 => value is closing', () => expect(service.value).toBe('closing'));
  test('#07 => sends OPEN again', () => service.send('OPEN'));
  test('#08 => value is opening again', () => expect(service.value).toBe('opening'));
  test('#09 => waits for arrival', () => wait(1_700));
  test('#10 => value is opened', () => expect(service.value).toBe('opened'));
  test('#11 => opens is 1', () => expect(service.context.opens).toBe(1));
  test('#12 => stops the service', service.stop);
});

describe('#08 => authentication', () => {
  const service = createAuthService();

  test('#01 => starts the service', service.start);

  test('#02 => sends LOGIN', () =>
    service.send({ type: 'LOGIN', payload: 'bri@beme.dev' }));

  test('#03 => value is signingIn', () => expect(service.value).toBe('signingIn'));
  test('#04 => sends FAILURE', () => service.send('FAILURE'));
  test('#05 => value is error', () => expect(service.value).toBe('error'));
  test('#06 => sends RETRY', () => service.send('RETRY'));

  test('#07 => value is signingIn again', () =>
    expect(service.value).toBe('signingIn'));

  test('#08 => sends SUCCESS', () => service.send('SUCCESS'));
  test('#09 => value is signedIn', () => expect(service.value).toBe('signedIn'));
  test('#10 => stops the service', service.stop);
});

describe('#09 => checkout', () => {
  const service = createCheckoutService();

  test('#01 => starts the service', service.start);
  test('#02 => sends ADD of 20', () => service.send({ type: 'ADD', payload: 20 }));
  test('#03 => items is 1', () => expect(service.context.items).toBe(1));
  test('#04 => sends first NEXT', () => service.send('NEXT'));
  test('#05 => value is shipping', () => expect(service.value).toBe('shipping'));
  test('#06 => sends second NEXT', () => service.send('NEXT'));
  test('#07 => value is payment', () => expect(service.value).toBe('payment'));
  test('#08 => sends PAY', () => service.send('PAY'));
  test('#09 => value is processing', () => expect(service.value).toBe('processing'));
  test('#10 => waits for completion', () => wait(1_700));
  test('#11 => value is success', () => expect(service.value).toBe('success'));

  test('#12 => receipt contains ORDER-', () =>
    expect(service.context.receipt).toContain('ORDER-'));

  test('#13 => stops the service', service.stop);
});

describe('#10 => media player', () => {
  const service = createMediaPlayerService();

  test('#01 => starts the service', service.start);
  test('#02 => sends PLAY', () => service.send('PLAY'));
  test('#03 => value is playing', () => expect(service.value).toBe('playing'));
  test('#04 => sends PAUSE', () => service.send('PAUSE'));
  test('#05 => value is paused', () => expect(service.value).toBe('paused'));
  test('#06 => sends PLAY again', () => service.send('PLAY'));
  test('#07 => value is playing again', () => expect(service.value).toBe('playing'));
  test('#08 => sends STOP', () => service.send('STOP'));
  test('#09 => value is stopped', () => expect(service.value).toBe('stopped'));
  test('#10 => stops the service', service.stop);
});

describe('#11 => rocket', () => {
  const service = createRocketService();

  test('#01 => starts the service', service.start);
  test('#02 => sends PREFLIGHT', () => service.send('PREFLIGHT'));
  test('#03 => value is preflight', () => expect(service.value).toBe('preflight'));
  test('#04 => waits for countdown', () => wait(1_600));
  test('#05 => value is countdown', () => expect(service.value).toBe('countdown'));
  test('#06 => waits for a tick', () => wait(1_000));

  test('#07 => countdown is below 10', () =>
    expect(service.context.countdown).toBeLessThan(10));

  test('#08 => stops the service', service.stop);
});

describe('#12 => character', () => {
  const service = createCharacterService();

  test('#01 => starts the service', service.start);
  test('#02 => sends ATTACK', () => service.send('ATTACK'));

  test('#03 => value is alive attacking', () =>
    expect(service.value).toEqual({ alive: 'attacking' }));

  test('#04 => waits for the attack', () => wait(950));
  test('#05 => xp is 25', () => expect(service.context.xp).toBe(25));
  test('#06 => sends REFILL', () => service.send('REFILL'));
  test('#07 => stamina is 70', () => expect(service.context.stamina).toBe(70));
  test('#08 => hp is 100', () => expect(service.context.hp).toBe(100));
  test('#09 => sends first HIT', () => service.send('HIT'));
  test('#10 => sends second HIT', () => service.send('HIT'));
  test('#11 => sends third HIT', () => service.send('HIT'));
  test('#12 => sends fourth HIT', () => service.send('HIT'));
  test('#13 => hp is 20', () => expect(service.context.hp).toBe(20));
  test('#14 => sends fifth HIT', () => service.send('HIT'));
  test('#15 => value is dead', () => expect(service.value).toBe('dead'));
  test('#16 => sends REVIVE', () => service.send('REVIVE'));

  test('#17 => value is alive idle', () =>
    expect(service.value).toEqual({ alive: 'idle' }));

  test('#18 => stops the service', service.stop);
});

describe('#13 => order fulfilment', () => {
  const service = createOrderService();

  test('#01 => starts the service', service.start);
  test('#02 => sends first ADVANCE', () => service.send('ADVANCE'));
  test('#03 => value is picking', () => expect(service.value).toBe('picking'));
  test('#04 => sends second ADVANCE', () => service.send('ADVANCE'));
  test('#05 => value is packed', () => expect(service.value).toBe('packed'));
  test('#06 => sends third ADVANCE', () => service.send('ADVANCE'));
  test('#07 => value is shipped', () => expect(service.value).toBe('shipped'));
  test('#08 => sends fourth ADVANCE', () => service.send('ADVANCE'));
  test('#09 => value is delivered', () => expect(service.value).toBe('delivered'));
  test('#10 => stops the service', service.stop);
});

describe('#14 => pomodoro', () => {
  describe('#01 => counts focus ticks down and pauses as a state', () => {
    const service = createPomodoroService();

    test('#01 => starts the service', service.start);
    test('#02 => sends START', () => service.send('START'));
    test('#03 => value is focus', () => expect(service.value).toBe('focus'));
    test('#04 => waits for a tick', () => wait(1_100));

    test('#05 => remaining is below 25', () =>
      expect(service.context.remaining).toBeLessThan(25));

    test('#06 => sends PAUSE', () => service.send('PAUSE'));
    test('#07 => value is paused', () => expect(service.value).toBe('paused'));
    test('#08 => sends RESUME', () => service.send('RESUME'));
    test('#09 => value is focus again', () => expect(service.value).toBe('focus'));
    test('#10 => stops the service', service.stop);
  });

  describe('#02 => re-arms each tick and switches phase through always', () => {
    const machine = PomodoroMachine.provideOptions(() => ({ delays: { TICK: 20 } }));
    const service = interpret(machine, {
      context: {
        remaining: 25,
        sessions: 0,
        totalFocus: 0,
        phase: 'idle',
        message: '',
      },
    });

    test('#01 => starts the service', service.start);
    test('#02 => sends START', () => service.send('START'));
    test('#03 => value is focus', () => expect(service.value).toBe('focus'));

    test('#04 => waits for a session', async () => {
      const deadline = Date.now() + 3_000;
      while (service.context.sessions < 1 && Date.now() < deadline) {
        await wait(10);
      }
    });

    test('#05 => sessions is 1', () => expect(service.context.sessions).toBe(1));

    test('#06 => totalFocus is 25', () =>
      expect(service.context.totalFocus).toBe(25));

    test('#07 => stops the service', service.stop);
  });
});

describe('#15 => door lock', () => {
  const press = (
    service: ReturnType<typeof createDoorLockService>,
    keys: string,
  ) => {
    for (const key of keys) service.send({ type: 'PRESS', payload: key });
    service.send({ type: 'PRESS', payload: '↵' });
  };

  describe('#01 => rejects a wrong code and accepts the secret', () => {
    const service = createDoorLockService();

    test('#01 => starts the service', service.start);
    test('#02 => presses 0000', () => press(service, '0000'));
    test('#03 => value is locked', () => expect(service.value).toBe('locked'));
    test('#04 => attempts is 1', () => expect(service.context.attempts).toBe(1));

    test('#05 => lastCode is 0000', () =>
      expect(service.context.lastCode).toBe('0000'));

    test('#06 => presses 1984', () => press(service, '1984'));
    test('#07 => value is unlocked', () => expect(service.value).toBe('unlocked'));
    test('#08 => entry is empty', () => expect(service.context.entry).toBe(''));

    test('#09 => lastCode is 1984', () =>
      expect(service.context.lastCode).toBe('1984'));

    test('#10 => sends OPEN', () => service.send('OPEN'));
    test('#11 => value is opened', () => expect(service.value).toBe('opened'));
    test('#12 => stops the service', service.stop);
  });

  describe('#02 => only locks after the door is closed', () => {
    const service = createDoorLockService();

    test('#01 => starts the service', service.start);
    test('#02 => presses 1984', () => press(service, '1984'));
    test('#03 => sends OPEN', () => service.send('OPEN'));
    test('#04 => value is opened', () => expect(service.value).toBe('opened'));
    test('#05 => sends LOCK while open', () => service.send('LOCK'));
    test('#06 => value stays opened', () => expect(service.value).toBe('opened'));

    test('#07 => message asks to close the door', () =>
      expect(service.context.message).toContain('Close the door'));

    test('#08 => sends CLOSE', () => service.send('CLOSE'));
    test('#09 => value is unlocked', () => expect(service.value).toBe('unlocked'));
    test('#10 => sends LOCK', () => service.send('LOCK'));
    test('#11 => value is locked', () => expect(service.value).toBe('locked'));
    test('#12 => stops the service', service.stop);
  });

  describe('#03 => clears the entry buffer and locks out after three failures', () => {
    const service = createDoorLockService();

    test('#01 => starts the service', service.start);
    test('#02 => presses 1', () => service.send({ type: 'PRESS', payload: '1' }));
    test('#03 => presses 9', () => service.send({ type: 'PRESS', payload: '9' }));
    test('#04 => entry is 19', () => expect(service.context.entry).toBe('19'));

    test('#05 => presses backspace', () =>
      service.send({ type: 'PRESS', payload: '⌫' }));

    test('#06 => entry is cleared', () => expect(service.context.entry).toBe(''));
    test('#07 => presses first 0000', () => press(service, '0000'));
    test('#08 => attempts is 1', () => expect(service.context.attempts).toBe(1));
    test('#09 => presses second 0000', () => press(service, '0000'));
    test('#10 => attempts is 2', () => expect(service.context.attempts).toBe(2));
    test('#11 => presses third 0000', () => press(service, '0000'));
    test('#12 => value is alarm', () => expect(service.value).toBe('alarm'));
    test('#13 => entry is empty', () => expect(service.context.entry).toBe(''));
    test('#14 => sends RESET', () => service.send('RESET'));
    test('#15 => value is locked', () => expect(service.value).toBe('locked'));
    test('#16 => attempts is 0', () => expect(service.context.attempts).toBe(0));
    test('#17 => entry stays empty', () => expect(service.context.entry).toBe(''));
    test('#18 => stops the service', service.stop);
  });
});

describe('#16 => network', () => {
  const service = createNetworkService();

  test('#01 => starts the service', service.start);
  test('#02 => sends CONNECT', () => service.send('CONNECT'));
  test('#03 => value is connecting', () => expect(service.value).toBe('connecting'));
  test('#04 => sends SUCCESS', () => service.send('SUCCESS'));
  test('#05 => value is online', () => expect(service.value).toBe('online'));
  test('#06 => sends PING', () => service.send('PING'));
  test('#07 => packets is 1', () => expect(service.context.packets).toBe(1));
  test('#08 => sends DISCONNECT', () => service.send('DISCONNECT'));
  test('#09 => value is offline', () => expect(service.value).toBe('offline'));
  test('#10 => stops the service', service.stop);
});

describe('#17 => washing machine', () => {
  const service = createWashingService();

  test('#01 => starts the service', service.start);
  test('#02 => sends START', () => service.send('START'));
  test('#03 => value is washing', () => expect(service.value).toBe('washing'));
  test('#04 => waits for the rinse', () => wait(2_100));
  test('#05 => value is rinsing', () => expect(service.value).toBe('rinsing'));
  test('#06 => stops the service', service.stop);
});

describe('#18 => form wizard', () => {
  const service = createWizardService();

  test('#01 => starts the service', service.start);
  test('#02 => sends NEXT from start', () => service.send('NEXT'));
  test('#03 => value is step1', () => expect(service.value).toBe('step1'));

  test('#04 => sets name to Bri', () =>
    service.send({ type: 'SET_NAME', payload: 'Bri' }));

  test('#05 => sends NEXT to step2', () => service.send('NEXT'));
  test('#06 => value is step2', () => expect(service.value).toBe('step2'));

  test('#07 => sets email', () =>
    service.send({ type: 'SET_EMAIL', payload: 'bri@beme.dev' }));

  test('#08 => sends NEXT to step3', () => service.send('NEXT'));
  test('#09 => value is step3', () => expect(service.value).toBe('step3'));

  test('#10 => sets role to Architect', () =>
    service.send({ type: 'SET_ROLE', payload: 'Architect' }));

  test('#11 => sends NEXT to review', () => service.send('NEXT'));
  test('#12 => value is review', () => expect(service.value).toBe('review'));
  test('#13 => sends SUBMIT', () => service.send('SUBMIT'));
  test('#14 => value is submitted', () => expect(service.value).toBe('submitted'));
  test('#15 => stops the service', service.stop);
});

describe('#19 => desk lamp', () => {
  describe('#01 => cycles through all five brightness states with one event', () => {
    const service = createDeskLampService();

    test('#01 => starts the service', service.start);
    test('#02 => initial value is off', () => expect(service.value).toBe('off'));
    test('#03 => sends first TOGGLE', () => service.send('TOGGLE'));
    test('#04 => value is low', () => expect(service.value).toBe('low'));
    test('#05 => level is 1', () => expect(service.context.level).toBe(1));
    test('#06 => sends second TOGGLE', () => service.send('TOGGLE'));
    test('#07 => value is medium', () => expect(service.value).toBe('medium'));
    test('#08 => level is 2', () => expect(service.context.level).toBe(2));
    test('#09 => sends third TOGGLE', () => service.send('TOGGLE'));
    test('#10 => value is high', () => expect(service.value).toBe('high'));
    test('#11 => level is 3', () => expect(service.context.level).toBe(3));
    test('#12 => sends fourth TOGGLE', () => service.send('TOGGLE'));
    test('#13 => value is max', () => expect(service.value).toBe('max'));
    test('#14 => level is 4', () => expect(service.context.level).toBe(4));
    test('#15 => sends fifth TOGGLE', () => service.send('TOGGLE'));
    test('#16 => value is off again', () => expect(service.value).toBe('off'));
    test('#17 => level is 0', () => expect(service.context.level).toBe(0));
    test('#18 => switches is 5', () => expect(service.context.switches).toBe(5));
    test('#19 => stops the service', service.stop);
  });

  describe('#02 => turns off directly from a lit position', () => {
    const service = createDeskLampService();

    test('#01 => starts the service', service.start);
    test('#02 => sends TOGGLE', () => service.send('TOGGLE'));
    test('#03 => value is low', () => expect(service.value).toBe('low'));
    test('#04 => sends OFF', () => service.send('OFF'));
    test('#05 => value is off', () => expect(service.value).toBe('off'));
    test('#06 => stops the service', service.stop);
  });
});

describe('#20 => kanban ticket', () => {
  const service = createKanbanService();

  test('#01 => starts the service', service.start);
  test('#02 => sends START', () => service.send('START'));
  test('#03 => value is inProgress', () => expect(service.value).toBe('inProgress'));
  test('#04 => sends BLOCK', () => service.send('BLOCK'));
  test('#05 => value is blocked', () => expect(service.value).toBe('blocked'));
  test('#06 => sends UNBLOCK', () => service.send('UNBLOCK'));

  test('#07 => value is inProgress again', () =>
    expect(service.value).toBe('inProgress'));

  test('#08 => sends REVIEW', () => service.send('REVIEW'));
  test('#09 => value is inReview', () => expect(service.value).toBe('inReview'));
  test('#10 => sends APPROVE', () => service.send('APPROVE'));
  test('#11 => value is done', () => expect(service.value).toBe('done'));
  test('#12 => stops the service', service.stop);
});
