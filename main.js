const config = {
    type: Phaser.AUTO,
    width: 360,
    height: 640,
    parent: 'game',
    backgroundColor: '#1d3557',
    resolution: Math.min(window.devicePixelRatio || 1, 3),
    scale: {
        parent: 'game',
        width: 360,
        height: 640,
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 850 },
            debug: false
        }
    },
    scene: { preload, create, update }
};

const game = new Phaser.Game(config);

const SCREEN = {
    MENU: 'menu',
    CADASTRO: 'cadastro',
    TUTORIAL: 'tutorial',
    PLAYING: 'playing',
    RANKING: 'ranking'
};

const RANKING_KEY = 'sipatRunRankingV2';
const SETORES = [
    'Administrativo',
    'Comercial',
    'Compras',
    'Estoque',
    'Financeiro',
    'Logistica',
    'Manutencao',
    'Producao',
    'Qualidade',
    'Recursos Humanos',
    'Seguranca do Trabalho',
    'Tecnologia'
];

// Ajuste estes pontos se a arte dos botoes/campos mudar.
const MENU_AREAS = {
    iniciar: { x: 180, y: 520, width: 200, height: 30 }, // Botao "Iniciar"
    ranking: { x: 180, y: 560, width: 200, height: 20 } // Botao "Ranking"
    
};

const CADASTRO_LAYOUT = {
    nome: { x: 115, y: 522, width: 150, height: 20 },
    setor: { x: 115, y: 553, width: 150, height: 20 },
    continuar: { x: 113, y: 475, width: 140, height: 30 }
};

let bg;
let bg1;
let bg2;
let floor;
let player;
let obstacles = [];
let score = 0;
let scoreText;
let gameOver = false;
let gameSpeed = 7;
let jumpLocked = false;
let collectibles;
let epiCount = 0;
let epiText;
let epiCollected = {
    capacete: false,
    oculos: false,
    luvas: false,
    protetor: false
};
let capaceteStatus;
let oculosStatus;
let luvasStatus;
let protetorStatus;
let isJumping = false;
let canRestart = false;
let jumpSound;
let collectSound;
let hitSound;
let bgMusic;

let currentScreen = SCREEN.MENU;
let screenObjects = [];
let cadastroDom = null;
let cadastroResizeHandler = null;
let playerInfo = {
    nome: '',
    setor: ''
};
let totalEpisCollected = 0;
let scoreSaved = false;

function preload() {

    this.load.image('menuScreen', 'assets/images/menu/menu.png');
    this.load.image('cadastroScreen', 'assets/images/menu/cadastro.png');
    this.load.image('tutorialScreen', 'assets/images/menu/tutorial.png');
    this.load.image('capacete', 'assets/images/items/capacete.png');
    this.load.image('luvas', 'assets/images/items/luvas.png');
    this.load.image('oculos', 'assets/images/items/oculos.png');
    this.load.image('protetor', 'assets/images/items/protetor.png');
    this.load.image('bg', 'assets/images/backgrounds/factory.png');
    this.load.spritesheet('playerRun', 'assets/images/player/run.png', {
        frameWidth: 222,
        frameHeight: 350
    });

    this.load.spritesheet('playerJump', 'assets/images/player/jump.png', {
        frameWidth: 256,
        frameHeight: 350
    });
    this.load.image('playerHit', 'assets/images/player/hit.png', {
        frameWidth: 256,
        frameHeight: 350
    });
    this.load.image('cone', 'assets/images/obstacles/cone.png');
    this.load.image('caixa', 'assets/images/obstacles/caixa.png');
    this.load.image('cabo', 'assets/images/obstacles/cabo.png');
    this.load.image('piso', 'assets/images/obstacles/piso_molhado.png');
    this.load.image('jump1', 'assets/images/player/jump1.png');
    this.load.image('jump2', 'assets/images/player/jump2.png');
    this.load.image('jump3', 'assets/images/player/jump3.png');
    this.load.image('hit1', 'assets/images/player/hit1.png');
    this.load.image('hit2', 'assets/images/player/hit2.png');
    this.load.image('hit3', 'assets/images/player/hit3.png');

    this.load.audio('jumpSound', 'assets/audio/jump.mp3');
    this.load.audio('collectSound', 'assets/audio/collect.mp3');
    this.load.audio('hitSound', 'assets/audio/hit.mp3');
    this.load.audio('bgMusic', 'assets/audio/music.mp3');

}

function create(data) {

    jumpSound = this.sound.add('jumpSound');
    collectSound = this.sound.add('collectSound');
    hitSound = this.sound.add('hitSound');
    bgMusic = this.sound.add('bgMusic');

    if (data && data.screen === SCREEN.RANKING) {
        showRankingScreen(this);
        return;
    }

    showMenuScreen(this);

}

function update() {
    if (currentScreen !== SCREEN.PLAYING) return;
    if (gameOver) return;

    score += 0.05;
    scoreText.setText('DIST\u00c2NCIA: ' + Math.floor(score) + 'm');

    bg1.x -= 6.0;
    bg2.x -= 6.0;

    if (bg1.x <= -180) {
        bg1.x = bg2.x + 360;
    }

    if (bg2.x <= -180) {
        bg2.x = bg1.x + 360;
    }

    gameSpeed += 0.0010;

    obstacles.forEach((obstacle, index) => {
        obstacle.x -= gameSpeed;

        if (
            this.physics.overlap(
                player,
                obstacle
            )
        ) {
            endGame(this);
        }

        if (obstacle.x < -100) {
            obstacle.destroy();
            obstacles.splice(index, 1);
        }
    });

    collectibles.getChildren().forEach((item) => {

        item.x -= gameSpeed;

        if (item.x < -100) { item.destroy(); }

    });

    if (
        isJumping &&
        (player.body.blocked.down ||
            player.body.touching.down)
    ) {

        isJumping = false;

        player.setTexture('playerRun');
        player.setScale(0.50);
        player.setFrame(0);

        player.body.setSize(100, 140);
        player.body.setOffset(75, 180);

    }

}

function showMenuScreen(scene) {
    currentScreen = SCREEN.MENU;
    clearScreen(scene);

    const menu = scene.add.image(180, 320, 'menuScreen');
    menu.setDisplaySize(360, 640);
    trackScreenObject(menu);

    createInvisibleArea(scene, MENU_AREAS.iniciar, () => {
        showCadastroScreen(scene);
    });

    createInvisibleArea(scene, MENU_AREAS.ranking, () => {
        showRankingScreen(scene);
    });
}

function showCadastroScreen(scene) {
    currentScreen = SCREEN.CADASTRO;
    clearScreen(scene);

    const cadastro = scene.add.image(180, 320, 'cadastroScreen');
    cadastro.setDisplaySize(360, 640);
    trackScreenObject(cadastro);

    createCadastroDom(scene);
}

function showTutorialScreen(scene) {
    currentScreen = SCREEN.TUTORIAL;
    clearScreen(scene);

    const tutorial = scene.add.image(180, 320, 'tutorialScreen');
    tutorial.setDisplaySize(360, 640);
    trackScreenObject(tutorial);

    scene.input.once('pointerdown', () => {
        startGame(scene);
    });
}

function showRankingScreen(scene) {
    currentScreen = SCREEN.RANKING;
    clearScreen(scene);

    const menu = scene.add.image(180, 320, 'menuScreen');
    menu.setDisplaySize(360, 640);
    trackScreenObject(menu);

    const panel = scene.add.rectangle(180, 320, 320, 465, 0x000000, 0.78);
    panel.setStrokeStyle(2, 0xffffff, 0.85);
    trackScreenObject(panel);

    trackScreenObject(scene.add.text(180, 105, 'RANKING', {
        fontSize: '30px',
        color: '#00ff88',
        fontStyle: 'bold'
    }).setOrigin(0.5));

    const ranking = loadRanking();

    if (ranking.length === 0) {
        trackScreenObject(scene.add.text(180, 295, 'Nenhuma pontua\u00e7\u00e3o salva', {
            fontSize: '17px',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5));
    } else {
        ranking.slice(0, 10).forEach((item, index) => {
            const y = 150 + index * 34;
            const line =
                (index + 1) + '. ' +
                limitText(item.nome, 10) + ' | ' +
                limitText(item.setor, 8) + ' | ' +
                item.pontuacao + 'm';

            trackScreenObject(scene.add.text(32, y, line, {
                fontSize: '14px',
                color: index === 0 ? '#00ff88' : '#ffffff',
                fontStyle: index === 0 ? 'bold' : 'normal'
            }));
        });
    }

    const voltarText = scene.add.text(180, 555, 'VOLTAR AO MENU', {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold'
    }).setOrigin(0.5);
    trackScreenObject(voltarText);

    createInvisibleArea(scene, { x: 180, y: 555, width: 250, height: 58 }, () => {
        showMenuScreen(scene);
    });
}

function startGame(scene) {
    currentScreen = SCREEN.PLAYING;
    clearScreen(scene);
    resetRunState();

    bgMusic.play({
        loop: true,
        volume: 0.3
    });

    epiCollected = {
        capacete: false,
        oculos: false,
        luvas: false,
        protetor: false
    };

    collectibles = scene.physics.add.group();

    spawnCollectible(scene);

    bg1 = scene.add.image(180, 320, 'bg');

    bg1.setDisplaySize(360, 640);

    bg2 = scene.add.image(540, 320, 'bg');

    bg2.setDisplaySize(360, 640);

    bg1.setDepth(0);

    scene.textures.get('playerRun').frameTotal;

    const ground = scene.add.rectangle(180, 555, 360, 20, 0x000000, 0);
    scene.physics.add.existing(ground, true);

    scoreText = scene.add.text(10, 20, 'DIST\u00c2NCIA: 0m', {
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold'
    });

    scene.add.text(95, 50, 'SIPAT RUN', {
        fontSize: '24px',
        color: '#ffffff',
        fontStyle: 'bold'
    });

    player = scene.physics.add.sprite(80, 480, 'playerRun', 0);
    player.setDepth(10);
    scene.time.addEvent({
        delay: 120,
        loop: true,
        callback: () => {

            if (isJumping || currentScreen !== SCREEN.PLAYING || gameOver) return;

            const nextFrame =
                (player.frame.name + 1) % 6;

            player.setFrame(nextFrame);

        }
    });
    player.setCollideWorldBounds(true);
    player.setGravityY(800);
    player.setScale(0.50);

    player.body.setSize(100, 130);
    player.body.setOffset(75, 180);

    scene.physics.add.collider(player, ground);

    scene.physics.add.overlap(
        player,
        collectibles,
        collectItem,
        null,
        scene
    );

    const epiPanel = scene.add.rectangle(
        315,
        70,
        80,
        120,
        0x000000,
        0.55
    );

    epiPanel.setStrokeStyle(
        2,
        0xffffff,
        0.9
    );

    epiPanel.setDepth(1);

    epiText = scene.add.text(295, 20, 'EPI:',
        {
            fontSize: '20px',
            color: '#ffffff',
            fontStyle: 'bold'
        }
    );

    capaceteStatus = scene.add.text(
        280,
        45,
        '\u{1FA96} - \u274C',
        {
            fontSize: '14px',
            color: '#ffffff'
        }
    );

    oculosStatus = scene.add.text(
        280,
        65,
        '\u{1F97D} - \u274C',
        {
            fontSize: '14px',
            color: '#ffffff'
        }
    );

    luvasStatus = scene.add.text(
        280,
        85,
        '\u{1F9E4} - \u274C',
        {
            fontSize: '14px',
            color: '#ffffff'
        }
    );

    protetorStatus = scene.add.text(
        280,
        105,
        '\u{1F3A7} - \u274C',
        {
            fontSize: '14px',
            color: '#ffffff'
        }
    );

    capaceteStatus.setDepth(2);
    oculosStatus.setDepth(2);
    luvasStatus.setDepth(2);
    protetorStatus.setDepth(2);
    epiText.setDepth(2);

    scene.time.addEvent({
        delay: 1950,
        callback: () => spawnObstacle(scene),
        loop: true
    });

    scene.time.addEvent({
        delay: 5000,
        callback: () => spawnCollectible(scene),
        loop: true
    });

    scene.input.on('pointerdown', () => {
        if (currentScreen !== SCREEN.PLAYING) return;
        if (gameOver) return;
        jump(scene);
    });

    scene.add.text(20, 610, 'TOQUE PARA PULAR OS OBST\u00c1CULOS', {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold'
    });
}

function resetRunState() {
    score = 0;
    gameSpeed = 7;
    gameOver = false;
    jumpLocked = false;
    isJumping = false;
    canRestart = false;
    obstacles = [];
    totalEpisCollected = 0;
    scoreSaved = false;
}

function createInvisibleArea(scene, area, callback) {
    const zone = scene.add.zone(area.x, area.y, area.width, area.height);
    zone.setOrigin(0.5);
    zone.setInteractive({ useHandCursor: true });
    zone.on('pointerdown', callback);
    trackScreenObject(zone);
    return zone;
}

function trackScreenObject(object) {
    screenObjects.push(object);
    return object;
}

function clearScreen(scene) {
    removeCadastroDom();

    screenObjects.forEach((object) => {
        if (object && object.destroy) {
            object.destroy();
        }
    });

    screenObjects = [];

    if (bgMusic && bgMusic.isPlaying && currentScreen !== SCREEN.PLAYING) {
        bgMusic.stop();
    }
}

function createCadastroDom(scene) {
    const host = document.getElementById('game');
    const canvas = host.querySelector('canvas');

    if (!host || !canvas) return;

    host.style.position = 'relative';

    const overlay = document.createElement('div');
    overlay.className = 'sipat-cadastro-overlay';
    overlay.style.position = 'absolute';
    overlay.style.pointerEvents = 'none';
    overlay.style.zIndex = '10';

    const nome = document.createElement('input');
    nome.type = 'text';
    nome.maxLength = 24;
    nome.value = playerInfo.nome || '';
    nome.placeholder = 'Nome';
    nome.autocomplete = 'name';
    nome.dataset.canvasX = CADASTRO_LAYOUT.nome.x;
    nome.dataset.canvasY = CADASTRO_LAYOUT.nome.y;
    nome.dataset.canvasWidth = CADASTRO_LAYOUT.nome.width;
    nome.dataset.canvasHeight = CADASTRO_LAYOUT.nome.height;
    applyCadastroFieldStyle(nome);

    const setor = document.createElement('select');
    setor.dataset.canvasX = CADASTRO_LAYOUT.setor.x;
    setor.dataset.canvasY = CADASTRO_LAYOUT.setor.y;
    setor.dataset.canvasWidth = CADASTRO_LAYOUT.setor.width;
    setor.dataset.canvasHeight = CADASTRO_LAYOUT.setor.height;
    applyCadastroFieldStyle(setor);

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Selecione o setor';
    setor.appendChild(placeholder);

    SETORES.forEach((setorNome) => {
        const option = document.createElement('option');
        option.value = setorNome;
        option.textContent = setorNome;
        setor.appendChild(option);
    });
    setor.value = playerInfo.setor || '';

    const continuar = document.createElement('button');
    continuar.type = 'button';
    continuar.textContent = '';
    continuar.ariaLabel = 'Continuar';
    continuar.dataset.canvasX = CADASTRO_LAYOUT.continuar.x;
    continuar.dataset.canvasY = CADASTRO_LAYOUT.continuar.y;
    continuar.dataset.canvasWidth = CADASTRO_LAYOUT.continuar.width;
    continuar.dataset.canvasHeight = CADASTRO_LAYOUT.continuar.height;
    continuar.style.position = 'absolute';
    continuar.style.pointerEvents = 'auto';
    continuar.style.background = 'transparent';
    continuar.style.border = '0';
    continuar.style.cursor = 'pointer';

    const erro = document.createElement('div');
    erro.style.position = 'absolute';
    erro.style.pointerEvents = 'none';
    erro.style.color = '#ff4444';
    erro.style.fontFamily = 'Arial, sans-serif';
    erro.style.fontWeight = 'bold';
    erro.style.textAlign = 'center';
    erro.style.textShadow = '0 1px 2px #000';
    erro.dataset.canvasX = 50;
    erro.dataset.canvasY = 392;
    erro.dataset.canvasWidth = 260;
    erro.dataset.canvasHeight = 28;

    continuar.addEventListener('click', () => {
        const nomeValue = nome.value.trim();
        const setorValue = setor.value;

        if (!nomeValue || !setorValue) {
            erro.textContent = 'Preencha nome e setor.';
            return;
        }

        playerInfo = {
            nome: nomeValue,
            setor: setorValue
        };

        showTutorialScreen(scene);
    });

    overlay.appendChild(nome);
    overlay.appendChild(setor);
    overlay.appendChild(continuar);
    overlay.appendChild(erro);
    host.appendChild(overlay);

    cadastroDom = overlay;
    cadastroResizeHandler = () => layoutCadastroDom();
    window.addEventListener('resize', cadastroResizeHandler);
    window.addEventListener('orientationchange', cadastroResizeHandler);
    layoutCadastroDom();
}

function applyCadastroFieldStyle(element) {
    element.style.position = 'absolute';
    element.style.pointerEvents = 'auto';
    element.style.boxSizing = 'border-box';
    element.style.border = '0';
    element.style.borderRadius = '6px';
    element.style.padding = '0 10px';
    element.style.background = '#ffffff';
    element.style.color = '#111111';
    element.style.fontFamily = 'Arial, sans-serif';
    element.style.outline = 'none';
}

function layoutCadastroDom() {
    if (!cadastroDom) return;

    const host = document.getElementById('game');
    const canvas = host.querySelector('canvas');
    if (!host || !canvas) return;

    const hostRect = host.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    const scaleX = canvasRect.width / 360;
    const scaleY = canvasRect.height / 640;

    cadastroDom.style.left = (canvasRect.left - hostRect.left) + 'px';
    cadastroDom.style.top = (canvasRect.top - hostRect.top) + 'px';
    cadastroDom.style.width = canvasRect.width + 'px';
    cadastroDom.style.height = canvasRect.height + 'px';

    Array.from(cadastroDom.children).forEach((element) => {
        const x = Number(element.dataset.canvasX || 0);
        const y = Number(element.dataset.canvasY || 0);
        const width = Number(element.dataset.canvasWidth || 0);
        const height = Number(element.dataset.canvasHeight || 0);

        element.style.left = (x * scaleX) + 'px';
        element.style.top = (y * scaleY) + 'px';
        element.style.width = (width * scaleX) + 'px';
        element.style.height = (height * scaleY) + 'px';
        element.style.fontSize = Math.max(13, 15 * scaleY) + 'px';
    });
}

function removeCadastroDom() {
    if (cadastroResizeHandler) {
        window.removeEventListener('resize', cadastroResizeHandler);
        window.removeEventListener('orientationchange', cadastroResizeHandler);
        cadastroResizeHandler = null;
    }

    if (cadastroDom && cadastroDom.parentNode) {
        cadastroDom.parentNode.removeChild(cadastroDom);
    }

    cadastroDom = null;
}

function jump(scene) {

    if (jumpLocked) return;

    if (
        player.body.blocked.down ||
        player.body.touching.down
    ) {

        isJumping = true;

        player.setTexture('jump1');
        player.setScale(0.75);

        player.body.setSize(70, 90);
        player.body.setOffset(90, 190);

        scene.time.delayedCall(80, () => {

            if (!gameOver) {
                player.setTexture('jump2');
                player.setScale(0.75);
            }

        });

        scene.time.delayedCall(160, () => {

            if (!gameOver) {
                player.setTexture('jump3');
                player.setScale(0.75);
            }

        });

        jumpSound.play();

        player.setVelocityY(-700);

        jumpLocked = true;

        scene.time.delayedCall(120, () => {

            jumpLocked = false;

        });

    }

}

function spawnObstacle(scene) {

    if (gameOver) return;
    if (currentScreen !== SCREEN.PLAYING) return;

    const type = Phaser.Math.Between(1, 4);

    let obstacle;

    if (type === 1) {

        obstacle = scene.add.image(
            400,
            525,
            'cone'
        );

        obstacle.setScale(0.50);

    }

    else if (type === 2) {

        obstacle = scene.add.image(
            400,
            525,
            'caixa'
        );

        obstacle.setScale(0.50);

    }

    else if (type === 3) {

        obstacle = scene.add.image(
            400,
            550,
            'piso'
        );

        obstacle.setScale(0.50);

    }

    else {

        obstacle = scene.add.image(
            400,
            550,
            'cabo'
        );

        obstacle.setScale(0.50);

    }

    scene.physics.add.existing(obstacle);

    obstacle.body.setAllowGravity(false);
    obstacle.body.setImmovable(true);

    obstacle.body.setSize(
        obstacle.width * 0.8,
        obstacle.height * 0.8
    );

    obstacles.push(obstacle);

}

function spawnCollectible(scene) {

    if (gameOver) return;
    if (currentScreen !== SCREEN.PLAYING) return;

    const items = [
        'capacete',
        'oculos',
        'luvas',
        'protetor'
    ];

    const randomItem =
        Phaser.Utils.Array.GetRandom(items);

    const item = collectibles.create(
        400,
        350,
        randomItem
    );

    item.setScale(0.45);

    item.body.setAllowGravity(false);

}

function collectItem(player, item) {

    collectSound.play();

    if (!item || !item.active) return;

    totalEpisCollected += 1;

    const itemType = item.texture.key;

    if (!epiCollected[itemType]) {

        epiCollected[itemType] = true;

        if (itemType === 'capacete') {
            capaceteStatus.setText('\u{1FA96} - \u2705');
        }

        if (itemType === 'oculos') {
            oculosStatus.setText('\u{1F97D} - \u2705');
        }

        if (itemType === 'luvas') {
            luvasStatus.setText('\u{1F9E4} - \u2705');
        }

        if (itemType === 'protetor') {
            protetorStatus.setText('\u{1F3A7} - \u2705');
        }
    }

    const collectedCount =
        Object.values(epiCollected)
            .filter(value => value).length;

    epiText.setText(
        'EPI: ' + collectedCount + '/4'
    );
    if (collectedCount === 4) {

        score += 100;

        showKitComplete(player.scene);

    }

    item.disableBody(true, true);

}

function showKitComplete(scene) {

    const msg = scene.add.text(
        50,
        250,
        'KIT EPI COMPLETO! \n+100m',
        {
            fontSize: '24px',
            color: '#ffffff',
            fontStyle: 'bold',
            align: 'center'
        }
    );

    scene.time.delayedCall(2000, () => {

        msg.destroy();

    });

    epiCollected = {
        capacete: false,
        oculos: false,
        luvas: false,
        protetor: false
    };

    epiText.setText('EPI: 0/4');

    capaceteStatus.setText('\u{1FA96} - \u274C');

    oculosStatus.setText('\u{1F97D} - \u274C');

    luvasStatus.setText('\u{1F9E4} - \u274C');

    protetorStatus.setText('\u{1F3A7} - \u274C');

}

function endGame(scene) {

    if (gameOver) return;

    gameOver = true;

    canRestart = false;

    saveCurrentScore();

    hitSound.play({
        volume: 0.5
    });

    if (bgMusic && bgMusic.isPlaying) {
        bgMusic.stop();
    }

    player.setTexture('hit1');
    player.setScale(0.70);
    player.body.setSize(70, 90);
    player.body.setOffset(90, 190);


    scene.time.delayedCall(100, () => {

        if (gameOver) {
            player.setTexture('hit2');
            player.setScale(0.70);
            player.body.setSize(70, 90);
            player.body.setOffset(90, 190);
        }

    });

    scene.time.delayedCall(200, () => {

        if (gameOver) {
            player.setTexture('hit3');
            player.setScale(0.70);
            player.body.setSize(70, 90);
            player.body.setOffset(90, 190);
        }

        scene.time.delayedCall(1200, () => {

            scene.add.text(
                50,
                400,
                'TOQUE PARA VER O RANKING',
                {
                    fontSize: '19px',
                    color: '#ffffff',
                    fontStyle: 'bold'
                }
            );

            scene.input.once('pointerdown', () => {
                scene.scene.restart({ screen: SCREEN.RANKING });
            });

        });

    });


    scene.add.rectangle(180, 320, 260, 140, 0x000000, 0.85);

    scene.add.text(85, 270, 'GAME OVER', {
        fontSize: '34px',
        color: '#ff4444',
        fontStyle: 'bold'
    });

    scene.add.text(110, 320, 'DIST\u00c2NCIA', {
        fontSize: '18px',
        color: '#ffffff'
    });

    scene.add.text(145, 350, Math.floor(score) + 'm', {
        fontSize: '26px',
        color: '#00ff88',
        fontStyle: 'bold'
    });

}

function saveCurrentScore() {
    if (scoreSaved) return;

    scoreSaved = true;

    const ranking = loadRanking();

    ranking.push({
        nome: playerInfo.nome || 'Jogador',
        setor: playerInfo.setor || 'Nao informado',
        pontuacao: Math.floor(score),
        data: new Date().toISOString(),
        epis: totalEpisCollected
    });

    ranking.sort((a, b) => b.pontuacao - a.pontuacao);

    try {
        localStorage.setItem(RANKING_KEY, JSON.stringify(ranking.slice(0, 20)));
    } catch (error) {
        console.warn('Nao foi possivel salvar o ranking.', error);
    }
}

function loadRanking() {
    try {
        const saved = localStorage.getItem(RANKING_KEY);
        const ranking = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(ranking)) return [];

        return ranking.sort((a, b) => b.pontuacao - a.pontuacao);
    } catch (error) {
        return [];
    }
}

function limitText(value, maxLength) {
    const text = String(value || '');

    if (text.length <= maxLength) return text;

    return text.slice(0, maxLength - 3) + '...';
}
