const config = {
    type: Phaser.AUTO,
    width: 360,
    height: 640,
    parent: 'game',
    backgroundColor: '#1d3557',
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

let bg;
let floor;
let player;
let obstacles = [];
let score = 0;
let scoreText;
let gameOver = false;
let gameSpeed = 7; // velocidade inicial do jogo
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

function preload() {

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
    this.load.image('jump2','assets/images/player/jump2.png');
    this.load.image('jump3', 'assets/images/player/jump3.png');
    this.load.image('hit1', 'assets/images/player/hit1.png');
    this.load.image('hit2', 'assets/images/player/hit2.png');
    this.load.image('hit3', 'assets/images/player/hit3.png');

                                    //AUDIO//

    this.load.audio('jumpSound', 'assets/audio/jump.mp3');
    this.load.audio('collectSound', 'assets/audio/collect.mp3');
    this.load.audio('hitSound', 'assets/audio/hit.mp3');
    this.load.audio('bgMusic', 'assets/audio/music.mp3');                                

}

function create() {


    jumpSound = this.sound.add('jumpSound');
    collectSound = this.sound.add('collectSound');
    hitSound = this.sound.add('hitSound');
    bgMusic = this.sound.add('bgMusic');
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
    
    collectibles = this.physics.add.group();

    spawnCollectible(this) 

        bg1 = this.add.image(180, 320, 'bg');

        bg1.setDisplaySize(360, 640);

        bg2 = this.add.image(540, 320, 'bg');

        bg2.setDisplaySize(360, 640);

        bg1.setDepth(0); // fundo atrás de tudo 
    
    const totalframes = 
    this.textures.get('playerRun').frameTotal;

    // chão invisível para colisão
    const ground = this.add.rectangle(180, 555, 360, 20, 0x000000, 0);
    this.physics.add.existing(ground, true);

    scoreText = this.add.text(10, 20, 'DISTÂNCIA: 0m', {
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold'
    });

    this.add.text(95, 50, 'SIPAT RUN', {
        fontSize: '24px',
        color: '#ffffff',
        fontStyle: 'bold'
    });

    player = this.physics.add.sprite(80, 480, 'playerRun', 0 ); // posição inicial do personagem
    player.setDepth(10); // personagem na frente do chão e do fundo
    this.time.addEvent({
    delay: 120,
    loop: true,
    callback: () => {

        if (isJumping) return;

        const nextFrame =
        (player.frame.name + 1) % 6;

        player.setFrame(nextFrame);

    }
});
    player.setCollideWorldBounds(true);
    player.setGravityY(850); // gravidade personalizada para um pulo mais realista
    player.setScale(0.50); // ajuste de escala para melhor encaixe na tela

    // hitbox simples e estável
    player.body.setSize(100, 130); // largura, altura da hitbox
    player.body.setOffset(75, 180); // deslocamento da hitbox para centralizar no personagem

    this.physics.add.collider(player, ground);

    console.log("PLAYER:", player);
    console.log("COLLECTIBLES:", collectibles);

    this.physics.add.overlap(
        player,
        collectibles,
        collectItem,
        null,
        this
);

    const epiPanel = this.add.rectangle(
    315, // posição X
    70,  // posição Y
    80,  // largura
    120,  // altura
    0x000000,
    0.55 //transparência
);

    epiPanel.setStrokeStyle(
    2,
    0xffffff,
    0.9
);



epiPanel.setDepth(1);

    epiText = this.add.text( 295, 20,'EPI:', 
        {
            fontSize: '20px',
            color: '#ffffff',
            fontStyle: 'bold'
        }
);

    capaceteStatus = this.add.text(
    280,
    45,
    '🪖 - ❌',
    {
        fontSize: '14px',
        color: '#ffffff'
    }
);

oculosStatus = this.add.text(
    280,
    65,
    '🥽 - ❌',
    {
        fontSize: '14px',
        color: '#ffffff'
    }
);

luvasStatus = this.add.text(
    280,
    85,
    '🧤 - ❌',
    {
        fontSize: '14px',
        color: '#ffffff'
    }
);

protetorStatus = this.add.text(
    280,
    105,
    '🎧 - ❌',
    {
        fontSize: '14px',
        color: '#ffffff'
    }
);

//trazer os status dos EPIs para frente do painel
    capaceteStatus.setDepth(2);
    oculosStatus.setDepth(2);
    luvasStatus.setDepth(2);
    protetorStatus.setDepth(2);
    epiText.setDepth(2);

    // deixa o personagem fixo no frame 0 por enquanto

    this.time.addEvent({
        delay: 1950, //intervalo de spawn dos obstáculos
        callback: () => spawnObstacle(this),
        loop: true
    });

    this.time.addEvent({
        delay: 5000, //intervalo de spawn dos itens coletáveis
        callback: () => spawnCollectible(this),
        loop: true
    });

    this.input.on('pointerdown', () => {
        if (gameOver) return;
        jump(this);
    });

    this.add.text(20, 610, 'TOQUE PARA PULAR OS OBSTÁCULOS', {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold'
    });
}

function update() {
    if (gameOver) return;

    score += 0.05;
    scoreText.setText('DISTÂNCIA: ' + Math.floor(score) + 'm');

    bg1.x -= 6.0; // velocidade de movimento do fundo
    bg2.x -= 6.0; // velocidade de movimento do fundo

        if (bg1.x <= -180) {
        bg1.x = bg2.x + 360;
}

        if (bg2.x <= -180) {
        bg2.x = bg1.x + 360;
}

    gameSpeed += 0.0010; // aceleração gradual do jogo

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

    player.body.setSize(100, 140); // reset da hitbox para corrida
    player.body.setOffset(75, 180); // reset da hitbox para corrida

  }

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

    const type = Phaser.Math.Between(1, 4);

    let obstacle;

    // CONE
    if (type === 1) {

        obstacle = scene.add.image(
            400,
            525,
            'cone'
        );

        obstacle.setScale(0.50);

    }

    // CAIXA
    else if (type === 2) {

        obstacle = scene.add.image(
            400,
            525, // ajuste para melhor encaixe no chão
            'caixa'
        );

        obstacle.setScale(0.50);

    }

    // PISO MOLHADO
    else if (type === 3) {

        obstacle = scene.add.image(
            400,
            550, // ajuste para melhor encaixe no chão  
            'piso'
        );

        obstacle.setScale(0.50);

    }

    // CABO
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

    // Hitbox mais justa
    obstacle.body.setSize(
        obstacle.width * 0.8,
        obstacle.height * 0.8
    );

    obstacles.push(obstacle);

}

function spawnCollectible(scene) { // função para gerar os itens coletáveis

    if (gameOver) return;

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

    const itemType = item.texture.key;

    console.log("ITEM:", itemType);
    console.log(epiCollected);

    if (!epiCollected[itemType]) {

        epiCollected[itemType] = true;

        if (itemType === 'capacete') {
            capaceteStatus.setText('🪖 - ✅');
     }

        if (itemType === 'oculos') {
            oculosStatus.setText('🥽 - ✅');
}

        if (itemType === 'luvas') {
            luvasStatus.setText('🧤 - ✅');
}

        if (itemType === 'protetor') {
            protetorStatus.setText('🎧 - ✅');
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

    capaceteStatus.setText('🪖 - ❌');

    oculosStatus.setText('🥽 - ❌');

    luvasStatus.setText('🧤 - ❌');

    protetorStatus.setText('🎧 - ❌');

}

function endGame(scene) {

    gameOver = true;

    canRestart = false;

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
        62,
        400,
        'TOQUE PARA REINICIAR',
        {
            fontSize: '20px',
            color: '#ffffff',
            fontStyle: 'bold'
        }
    );

    scene.input.once('pointerdown', () => {

        score = 0;
        gameSpeed = 5;
        gameOver = false;
        obstacles = [];

        scene.scene.restart();

    });

});

});
    

    scene.add.rectangle(180, 320, 260, 140, 0x000000, 0.85);

    scene.add.text(85, 270, 'GAME OVER', {
        fontSize: '34px',
        color: '#ff4444',
        fontStyle: 'bold'
    });

    scene.add.text(110, 320, 'DISTÂNCIA', {
        fontSize: '18px',
        color: '#ffffff'
    });

    scene.add.text(145, 350, Math.floor(score) + 'm', {
        fontSize: '26px',
        color: '#00ff88',
        fontStyle: 'bold'
    });   

}