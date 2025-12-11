var fondo;
var nave;
var balas;
var tiempoEntreBalas = 400;
var tiempo = 0;
var malos;
var timer;
var puntos;
var txtPuntos;
var vidas;
var txtVidas;
var juego;
var sonidoLaser;
var sonidoExplosion;
var musicaFondo;

var Terminado = {
    preload: function() {
    },
    create: function() {

        juego.stage.backgroundColor = "#990000"; 
        
        if (musicaFondo) {
            musicaFondo.stop();
        }

        var estilo = { font: "bold 32px Arial", fill: "#FFFFFF", align: "center" };
        var texto = juego.add.text(juego.width / 2, juego.height / 2, "GAME OVER", estilo);
        texto.anchor.setTo(0.5); 

        var estiloSub = { font: "14px Arial", fill: "#FFFFFF", align: "center" };
        var textoSub = juego.add.text(juego.width / 2, juego.height / 2 + 40, "Presiona F5 para reiniciar", estiloSub);
        textoSub.anchor.setTo(0.5);
    }
};

var Juego = {

    preload: function() {
        juego.load.image('nave', 'img/nave.png');
        juego.load.image('laser', 'img/laser.png');
        juego.load.image('malo', 'img/malo.png');
        juego.load.image('bg', 'img/bg.png');
        juego.load.audio('laser', 'sounds/disparo.mp3');
        juego.load.audio('explosion', 'sounds/malo_muerte.mp3');
        juego.load.audio('bgm', 'sounds/tema_fondo.wav')
    },

    create: function() {
		
        fondo = juego.add.tileSprite(0, 0, 400, 540, 'bg');
        juego.physics.startSystem(Phaser.Physics.ARCADE);

        sonidoLaser = juego.add.audio('laser');
        sonidoExplosion = juego.add.audio('explosion');

        musicaFondo = juego.add.audio('bgm');
        musicaFondo.loop = true;
        musicaFondo.play(); 
        musicaFondo.volume = 0.3;

        nave = juego.add.sprite(juego.width / 2, 485, 'nave');
        nave.anchor.setTo(0.5);
        juego.physics.arcade.enable(nave, true);

        balas = juego.add.group();
        balas.enableBody = true;
        balas.setBodyType = Phaser.Physics.ARCADE;
        balas.createMultiple(50, 'laser');
        balas.setAll('anchor.x', 0.5);
        balas.setAll('anchor.y', 0.5);
        balas.setAll('checkWorldBounds', true);
        balas.setAll('outOfBoundsKill', true);

        malos = juego.add.group();
        malos.enableBody = true;
        malos.setBodyType = Phaser.Physics.ARCADE;
        malos.createMultiple(30, 'malo');
        malos.setAll('anchor.x', 0.5);
        malos.setAll('anchor.y', 0.5);
        malos.setAll('checkWorldBounds', true);
        malos.setAll('outOfBoundsKill', true);

        timer = juego.time.events.loop(2000, this.crearEnemigo, this);

        puntos = 0;
        juego.add.text(20, 20, "Puntos: ", { font: "14px Arial", fill: "#FFF" });
        txtPuntos = juego.add.text(80, 20, "0", { font: "14px Arial", fill: "#FFF" });

        vidas = 3;
        juego.add.text(310, 20, "Vidas: ", { font: "14px Arial", fill: "#FFF" });
        txtVidas = juego.add.text(360, 20, "3", { font: "14px Arial", fill: "#FFF" });
    },

    update: function() {
		fondo.tilePosition.y += 1;
        nave.rotation = juego.physics.arcade.angleToPointer(nave) + Math.PI / 2;

        if (juego.input.activePointer.isDown) {
            this.disparar();
        }

        juego.physics.arcade.overlap(balas, malos, this.colision, null, this);

        malos.forEachAlive(function(m) {
            if (m.position.y > 520 && m.position.y < 521) {
                vidas -= 1;
                txtVidas.text = vidas; 
            }
        });

        if (vidas == 0) {
            juego.state.start('Terminado');
        }
    },

    disparar: function() {
        if (juego.time.now > tiempo && balas.countDead() > 0) {
            tiempo = juego.time.now + tiempoEntreBalas;
            var bala = balas.getFirstDead();
            bala.anchor.setTo(0.5);
            bala.reset(nave.x, nave.y);
            bala.rotation = juego.physics.arcade.angleToPointer(bala) + Math.PI / 2;
            juego.physics.arcade.moveToPointer(bala, 200);
            sonidoLaser.play();
            sonidoLaser.volume = 0.3;

        }
    },

    crearEnemigo: function() {
        var enem = malos.getFirstDead();
        if (enem) {
            var num = Math.floor(Math.random() * 10) + 1;
            enem.reset(num * 38, 0);
            enem.anchor.setTo(0.5);
            enem.body.velocity.y = 100;
            enem.checkWorldBounds = true;
            enem.outOfBoundsKill = true;
        }
    },

    colision: function(b, m) {
        b.kill();
        m.kill();
        puntos++;
        txtPuntos.text = puntos; 
        sonidoExplosion.play();
        sonidoExplosion.volume = 0.4;

    }
};