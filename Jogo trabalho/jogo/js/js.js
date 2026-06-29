function start() {

  $("#energia").remove();
  $("#placar").remove();
  $("#jogador").remove();
  $("#inimigo1").remove();
  $("#inimigo2").remove();
  $("#inimigo3").remove();
  $("#inimigo4").remove();
  $("#inimigo5").remove();
  $("#disparoInimigo").remove();
  $("#amigo").remove();
  $("#amigo2").remove();

  $("#inicio").hide();

  $("#fundoGame").append("<div id='jogador' class='anima1'></div>");
  $("#fundoGame").append("<div id='inimigo1' class='anima2'></div>");
  $("#fundoGame").append("<div id='inimigo2'></div>");
  $("#fundoGame").append("<div id='inimigo3'></div>");
  $("#fundoGame").append("<div id='inimigo4'></div>");
  $("#fundoGame").append("<div id='inimigo5'></div>");
  $("#fundoGame").append("<div id='amigo' class='anima3'></div>");
  $("#fundoGame").append("<div id='amigo2' class='anima3'></div>");
  $("#fundoGame").append("<div id='placar'></div>");
  $("#fundoGame").append("<div id='energia'></div>");

  // Principais variáveis do jogo
  var jogo = {}
  var velocidade = 5;
  var velocidadeInimigo3 = 4;
  var velocidadeInimigo5 = 2;
  var posicaoY = parseInt(Math.random() * 450);
  var posicaoY3 = parseInt(Math.random() * 450);
  var posicaoY5 = parseInt(Math.random() * 450);

  // Define posições iniciais escalonadas surgindo da direita
  $("#inimigo1").css("left", 950).css("top", posicaoY);
  $("#inimigo2").css("left", 1100).css("top", parseInt(Math.random() * 450));
  $("#inimigo3").css("left", 1250).css("top", posicaoY3);
  $("#inimigo4").css("left", 1400).css("top", parseInt(Math.random() * 450));
  $("#inimigo5").css("left", 2000).css("top", posicaoY5);
  $("#amigo").css("left", 950).css("top", parseInt(Math.random() * 450));
  $("#amigo2").css("left", 1200).css("top", parseInt(Math.random() * 450));
  var podeAtirar = true;
  var fimdejogo = false;
  var pontos = 0;
  var salvos = 0;
  var energiaAtual = 3;

  $("#energia")
    .removeClass("energia0 energia1 energia2 energia3")
    .addClass("energia3");

  // Sons do jogo
  var somDisparo = document.getElementById("somDisparo");
  var somExplosao = document.getElementById("somExplosao");
  var musica = document.getElementById("musica");
  var somGameover = document.getElementById("somGameover");
  var somPerdido = document.getElementById("somPerdido");
  var somResgate = document.getElementById("somResgate");

  // Função auxiliar para reprodução de áudio segura (evita erros se os arquivos estiverem ausentes)
  function tocarSom(elementoAudio) {
    if (elementoAudio && typeof elementoAudio.play === "function") {
      try {
        elementoAudio.currentTime = 0;
        var playPromise = elementoAudio.play();
        if (playPromise !== undefined) {
          playPromise.catch(function (error) {
            console.log("Reprodução de áudio prevenida ou falhou:", error);
          });
        }
      } catch (e) {
        console.log("Erro ao tocar som:", e);
      }
    }
  }

  // Música em loop com tratamento de erros
  if (musica) {
    try {
      musica.addEventListener("ended", function () {
        musica.currentTime = 0;
        tocarSom(musica);
      }, false);
      tocarSom(musica);
    } catch (e) {
      console.log("Erro ao iniciar música de fundo:", e);
    }
  }

  // Mapeamento de teclas (suporta W/S/D e Setas/Espaço)
  var TECLA = {
    W: 87,
    S: 83,
    D: 68,
    UP: 38,
    DOWN: 40,
    SPACE: 32
  
  }

  jogo.pressionou = [];

  // Captura de eventos do teclado
  $(document).keydown(function (e) {
    jogo.pressionou[e.which] = true;
  });

  $(document).keyup(function (e) {
    jogo.pressionou[e.which] = false;
  });

  // Game Loop
  jogo.timer = setInterval(loop, 30);
  var temporizadorTiroInimigo = window.setInterval(atirarInimigo, 2500);

  function loop() {
    movefundo();
    movejogador();
    moveinimigo1();
    moveinimigo2();
    moveinimigo3();
    moveinimigo4();
    moveinimigo5();
    moveamigo();
    moveamigo2();
    colisao();
    placar();
    energia();
  }


  function estaNaTela(elemento) {
  var x = parseInt($(elemento).css("left"));
  return x > -50 && x < 950;
}

  // Função que movimenta o fundo do jogo (rolagem lateral de estrelas)
  function movefundo() {
    var esquerda = parseInt($("#fundoGame").css("background-position"));
    $("#fundoGame").css("background-position", esquerda - 2); // Velocidade do scroll um pouco maior para dinamismo
  }

  // Movimentação do Jogador com limites de tela
  function movejogador() {
    if (jogo.pressionou[TECLA.W] || jogo.pressionou[TECLA.UP]) {
      var topo = parseInt($("#jogador").css("top"));
      $("#jogador").css("top", topo - 10);

      if (topo <= 0) {
        $("#jogador").css("top", 0);
      }
    }

    if (jogo.pressionou[TECLA.S] || jogo.pressionou[TECLA.DOWN]) {
      var topo = parseInt($("#jogador").css("top"));
      $("#jogador").css("top", topo + 10);

      if (topo >= 434) {
        $("#jogador").css("top", 434);
      }
    }

    if (jogo.pressionou[TECLA.D] || jogo.pressionou[TECLA.SPACE]) {
      disparo();
    }
  }

  // Movimentação do Inimigo 1 (Caça alienígena rápido)
  function moveinimigo1() {
    var posicaoX = parseInt($("#inimigo1").css("left"));
    $("#inimigo1").css("left", posicaoX - velocidade);
    $("#inimigo1").css("top", posicaoY);

    if (posicaoX <= -200) {
      posicaoY = parseInt(Math.random() * 450);
      $("#inimigo1").css("left", 950);
      $("#inimigo1").css("top", posicaoY);
    }
  }

  // Movimentação do Inimigo 2 (Mina espacial / Asteroide)
  function moveinimigo2() {
    var posicaoX = parseInt($("#inimigo2").css("left"));
    $("#inimigo2").css("left", posicaoX - 3);

    if (posicaoX <= -165) {
      $("#inimigo2").css("left", 950);
      $("#inimigo2").css("top", parseInt(Math.random() * 450));
    }
  }

  function obterYValidoParaAmigo(novoX) {
    var novoY = parseInt(Math.random() * 450);
    var amigo2 = $("#amigo2");
    if (amigo2.length > 0) {
      var amigo2X = parseInt(amigo2.css("left"));
      var amigo2Y = parseInt(amigo2.css("top"));
      var tentativas = 0;
      while (Math.abs(novoX - amigo2X) < 60 && Math.abs(novoY - amigo2Y) < 60 && tentativas < 20) {
        novoY = parseInt(Math.random() * 450);
        tentativas++;
      }
    }
    return novoY;
  }

  function obterYValidoParaAmigo2(novoX) {
    var novoY = parseInt(Math.random() * 450);
    var amigo = $("#amigo");
    if (amigo.length > 0) {
      var amigoX = parseInt(amigo.css("left"));
      var amigoY = parseInt(amigo.css("top"));
      var tentativas = 0;
      while (Math.abs(novoX - amigoX) < 60 && Math.abs(novoY - amigoY) < 60 && tentativas < 20) {
        novoY = parseInt(Math.random() * 450);
        tentativas++;
      }
    }
    return novoY;
  }

  // Movimentação do Cristal de Energia (flutua horizontalmente)
  function moveamigo() {

    var posicaoX = parseInt($("#amigo").css("left"));

    $("#amigo").css("left", posicaoX - 6);

    if (posicaoX <= -44) {

      $("#amigo").css("left", 950);
      $("#amigo").css("top", obterYValidoParaAmigo(950));
    }
  }

  // Movimentação do Inimigo 3 (Segunda nave inimiga)
  function moveinimigo3() {
    var posicaoX = parseInt($("#inimigo3").css("left"));
    $("#inimigo3").css("left", posicaoX - velocidadeInimigo3);
    $("#inimigo3").css("top", posicaoY3);

    if (posicaoX <= -256) {
      posicaoY3 = parseInt(Math.random() * 450);
      $("#inimigo3").css("left", 950);
      $("#inimigo3").css("top", posicaoY3);
    }
  }

  // Movimentação do Inimigo 4 (Segundo Asteroide)
  function moveinimigo4() {
    var posicaoX = parseInt($("#inimigo4").css("left"));
    $("#inimigo4").css("left", posicaoX - 2);

    if (posicaoX <= -165) {
      $("#inimigo4").css("left", 950);
      $("#inimigo4").css("top", parseInt(Math.random() * 450));
    }
  }

  // Movimentação do Inimigo 5 (Nave Atiradora)
  function moveinimigo5() {
    var inimigo5 = $("#inimigo5");
    if (inimigo5.length > 0) {
      var posicaoX = parseInt(inimigo5.css("left"));
      inimigo5.css("left", posicaoX - velocidadeInimigo5);
      inimigo5.css("top", posicaoY5);

      if (posicaoX <= -256) {
        inimigo5.remove();
        reposicionaInimigo5();
      }
    }
  }

  // Movimentação do Cristal de Energia 2
  function moveamigo2() {
    var posicaoX = parseInt($("#amigo2").css("left"));
    $("#amigo2").css("left", posicaoX - 6);

    if (posicaoX <= -44) {
      $("#amigo2").css("left", 950);
      $("#amigo2").css("top", obterYValidoParaAmigo2(950));
    }
  }

  // Disparo do Laser
  function disparo() {
    if (podeAtirar == true) {
      tocarSom(somDisparo);
      podeAtirar = false;

      var topo = parseInt($("#jogador").css("top"));
      var posicaoX = parseInt($("#jogador").css("left"));
      var tiroX = posicaoX + 180;
      var topoTiro = topo + 42; // Ajustado para alinhar perfeitamente ao bico da nave

      $("#fundoGame").append("<div id='disparo'></div>");
      $("#disparo").css("top", topoTiro);
      $("#disparo").css("left", tiroX);

      var tempoDisparo = window.setInterval(executaDisparo, 30);
    }

    function executaDisparo() {
      var posicaoX = parseInt($("#disparo").css("left"));
      $("#disparo").css("left", posicaoX + 15);

      if (posicaoX > 900) {
        window.clearInterval(tempoDisparo);
        tempoDisparo = null;
        $("#disparo").remove();
        podeAtirar = true;
      }
    }
  }

  // Disparo do Laser Inimigo
  function atirarInimigo() {
    if (fimdejogo == false) {
      var inimigo5 = $("#inimigo5");
      if (inimigo5.length > 0) {
        var posicaoX = parseInt(inimigo5.css("left"));
        var posicaoY = parseInt(inimigo5.css("top"));
        if (posicaoX > 0 && posicaoX < 900) {
          disparoInimigo(posicaoX, posicaoY);
        }
      }
    }
  }

  function disparoInimigo(origemX, origemY) {
    var tiroX = origemX;
    var topoTiro = origemY + 45;

    if ($("#disparoInimigo").length === 0) {
      $("#fundoGame").append("<div id='disparoInimigo'></div>");
      $("#disparoInimigo").css("top", topoTiro);
      $("#disparoInimigo").css("left", tiroX);

      var tempoDisparoInimigo = window.setInterval(executaDisparoInimigo, 30);
    }

    function executaDisparoInimigo() {
      var disparo = $("#disparoInimigo");
      if (disparo.length > 0) {
        var posicaoX = parseInt(disparo.css("left"));
        disparo.css("left", posicaoX - 12); // Velocidade do tiro inimigo

        if (posicaoX < -50 || fimdejogo == true) {
          window.clearInterval(tempoDisparoInimigo);
          tempoDisparoInimigo = null;
          $("#disparoInimigo").remove();
        }
      } else {
        window.clearInterval(tempoDisparoInimigo);
        tempoDisparoInimigo = null;
      }
    }
  }

  // Sistema de Colisões
  function colisao() {
    var colisao1 = ($("#jogador").collision($("#inimigo1")));
    var colisao2 = ($("#jogador").collision($("#inimigo2")));
    var colisao3 = ($("#disparo").collision($("#inimigo1")));
    var colisao4 = ($("#disparo").collision($("#inimigo2")));
    var colisao5 = ($("#jogador").collision($("#amigo")));
    var colisao6 = $("#amigo").length ? 
    $("#inimigo1, #inimigo2, #inimigo3, #inimigo4, #inimigo5").collision($("#amigo")) : [];

    // Novas colisões
    var colisao7 = ($("#jogador").collision($("#inimigo3")));
    var colisao8 = ($("#jogador").collision($("#inimigo4")));
    var colisao9 = ($("#disparo").collision($("#inimigo3")));
    var colisao10 = ($("#disparo").collision($("#inimigo4")));
    var colisao11 = ($("#jogador").collision($("#amigo2")));
    var colisao12 = $("#amigo2").length ? 
    $("#inimigo1, #inimigo2, #inimigo3, #inimigo4, #inimigo5").collision($("#amigo2")) : [];
    var colisao13 = ($("#jogador").collision($("#inimigo5")));
    var colisao14 = ($("#disparo").collision($("#inimigo5")));
    var colisao15 = ($("#jogador").collision($("#disparoInimigo")));

    // Jogador bate no Inimigo 1
   if (colisao1.length > 0 && estaNaTela("#inimigo1")) {
  energiaAtual--;
      var inimigo1X = parseInt($("#inimigo1").css("left"));
      var inimigo1Y = parseInt($("#inimigo1").css("top"));
      explosao1(inimigo1X, inimigo1Y);

      posicaoY = parseInt(Math.random() * 450);
      $("#inimigo1").css("left", 950);
      $("#inimigo1").css("top", posicaoY);
    }

    // Jogador bate no Inimigo 2 (Asteroide 1)
    if (colisao2.length > 0) {
      energiaAtual--;
      var inimigo2X = parseInt($("#inimigo2").css("left"));
      var inimigo2Y = parseInt($("#inimigo2").css("top"));
      explosao2(inimigo2X, inimigo2Y);

      $("#inimigo2").remove();
      reposicionaInimigo2();
    }

    // Jogador bate no Inimigo 3 (Nave Inimiga 2)
    if (colisao7.length > 0) {
      energiaAtual--;
      var inimigo3X = parseInt($("#inimigo3").css("left"));
      var inimigo3Y = parseInt($("#inimigo3").css("top"));
      explosao1(inimigo3X, inimigo3Y);

      posicaoY3 = parseInt(Math.random() * 450);
      $("#inimigo3").css("left", 950);
      $("#inimigo3").css("top", posicaoY3);
    }

    // Jogador bate no Inimigo 4 (Asteroide 2)
    if (colisao8.length > 0) {
      energiaAtual--;
      var inimigo4X = parseInt($("#inimigo4").css("left"));
      var inimigo4Y = parseInt($("#inimigo4").css("top"));
      explosao2(inimigo4X, inimigo4Y);

      $("#inimigo4").remove();
      reposicionaInimigo4();
    }

    // Laser atinge o Inimigo 1
    if (colisao3.length > 0) {
      velocidade = velocidade + 0.3;
      pontos = pontos + 100;
      var inimigo1X = parseInt($("#inimigo1").css("left"));
      var inimigo1Y = parseInt($("#inimigo1").css("top"));
      explosao1(inimigo1X, inimigo1Y);

      $("#disparo").css("left", 950); // Move fora da tela para remoção segura

      posicaoY = parseInt(Math.random() * 450);
      $("#inimigo1").css("left", 950);
      $("#inimigo1").css("top", posicaoY);
    }

    // Laser atinge o Inimigo 2 (Asteroide/Mina 1)
    if (colisao4.length > 0) {
      pontos = pontos + 50;
      var inimigo2X = parseInt($("#inimigo2").css("left"));
      var inimigo2Y = parseInt($("#inimigo2").css("top"));

      $("#inimigo2").remove();
      explosao2(inimigo2X, inimigo2Y);
      $("#disparo").css("left", 950);

      reposicionaInimigo2();
    }

    // Laser atinge o Inimigo 3 (Nave Inimiga 2)
    if (colisao9.length > 0) {
      velocidadeInimigo3 = velocidadeInimigo3 + 0.3;
      pontos = pontos + 100;
      var inimigo3X = parseInt($("#inimigo3").css("left"));
      var inimigo3Y = parseInt($("#inimigo3").css("top"));
      explosao1(inimigo3X, inimigo3Y);

      $("#disparo").css("left", 950);

      posicaoY3 = parseInt(Math.random() * 450);
      $("#inimigo3").css("left", 950);
      $("#inimigo3").css("top", posicaoY3);
    }

    // Laser atinge o Inimigo 4 (Asteroide 2)
    if (colisao10.length > 0) {
      pontos = pontos + 50;
      var inimigo4X = parseInt($("#inimigo4").css("left"));
      var inimigo4Y = parseInt($("#inimigo4").css("top"));

      $("#inimigo4").remove();
      explosao2(inimigo4X, inimigo4Y);
      $("#disparo").css("left", 950);

      reposicionaInimigo4();
    }

    // Nave coleta o Cristal de Energia (Amigo 1)
    if (colisao5.length > 0) {
      tocarSom(somResgate);
      salvos++;
      $("#amigo").remove();
      reposicionaAmigo();
    }

    // Nave coleta o Cristal de Energia (Amigo 2)
    if (colisao11.length > 0) {
      tocarSom(somResgate);
      salvos++;
      $("#amigo2").remove();
      reposicionaAmigo2();
    }

    // Inimigos colidem e destroem o Cristal de Energia 1
    if (colisao6.length > 0) {
      var amigoX = parseInt($("#amigo").css("left"));
      var amigoY = parseInt($("#amigo").css("top"));
      explosao3(amigoX, amigoY);

      $("#amigo").remove();
      reposicionaAmigo();
    }

    // Inimigos colidem e destroem o Cristal de Energia 2
    if (colisao12.length > 0) {
      var amigo2X = parseInt($("#amigo2").css("left"));
      var amigo2Y = parseInt($("#amigo2").css("top"));
      explosao3(amigo2X, amigo2Y);

      $("#amigo2").remove();
      reposicionaAmigo2();
    }

    // Jogador bate no Inimigo 5 (Nave Atiradora)
    if (colisao13.length > 0) {
      energiaAtual--;
      var inimigo5 = $("#inimigo5");
      if (inimigo5.length > 0) {
        var inimigo5X = parseInt(inimigo5.css("left"));
        var inimigo5Y = parseInt(inimigo5.css("top"));
        explosao1(inimigo5X, inimigo5Y);
        inimigo5.remove();
      }
      reposicionaInimigo5();
    }

    // Laser atinge o Inimigo 5 (Nave Atiradora)
    if (colisao14.length > 0) {
      velocidadeInimigo5 = velocidadeInimigo5 + 0.1;
      pontos = pontos + 150;
      var inimigo5 = $("#inimigo5");
      if (inimigo5.length > 0) {
        var inimigo5X = parseInt(inimigo5.css("left"));
        var inimigo5Y = parseInt(inimigo5.css("top"));
        explosao1(inimigo5X, inimigo5Y);
        inimigo5.remove();
      }
      $("#disparo").css("left", 950);
      reposicionaInimigo5();
    }

    // Jogador é atingido pelo Disparo Inimigo
    if (colisao15.length > 0) {
      energiaAtual--;
      var disparoInimigoX = parseInt($("#disparoInimigo").css("left"));
      var disparoInimigoY = parseInt($("#disparoInimigo").css("top"));

      explosao2(disparoInimigoX, disparoInimigoY - 30);

      $("#disparoInimigo").remove();
    }
  }

  // Explosão Inimigo 1 (Caça alienígena)
  function explosao1(inimigo1X, inimigo1Y) {

    if (isNaN(inimigo1X) || isNaN(inimigo1Y)) {
      return;
    }

    tocarSom(somExplosao);

    $("#explosao1").remove();

    $("#fundoGame").append("<div id='explosao1'></div>");

    var div = $("#explosao1");

    div.css("top", inimigo1Y );
    div.css("left", inimigo1X - 5);

    div.animate({
      width: 200,
      height: 200,
      top: inimigo1Y - 67,
      left: inimigo1X + 28,
      opacity: 0
    }, "slow");

    setTimeout(function () {
      $("#explosao1").remove();
    }, 1000);
  }

  // Explosão Inimigo 2 (Asteroide/Mina)
  function explosao2(inimigo2X, inimigo2Y) {

    if (isNaN(inimigo2X) || isNaN(inimigo2Y)) {
      return;
    }

    tocarSom(somExplosao);

    $("#explosao2").remove();

    $("#fundoGame").append("<div id='explosao2'></div>");

    var div2 = $("#explosao2");

    div2.css("top", inimigo2Y );
    div2.css("left", inimigo2X - 5);

    div2.animate({
      width: 200,
      height: 200,
      top: inimigo2Y - 65,
      left: inimigo2X - 18,
      opacity: 0
    }, "slow");

    setTimeout(function () {
      $("#explosao2").remove();
    }, 1000);
  }

  // Desintegração do Cristal de Energia
  function explosao3(amigoX, amigoY) {
    tocarSom(somPerdido);
    $("#fundoGame").append("<div id='explosao3' class='anima4'></div>");
    $("#explosao3").css("top", amigoY);
    $("#explosao3").css("left", amigoX);

    var tempoExplosao3 = window.setInterval(resetaExplosao3, 1000);

    function resetaExplosao3() {
      $("#explosao3").remove();
      window.clearInterval(tempoExplosao3);
      tempoExplosao3 = null;
    }
  }

  // Reposiciona Inimigo 2
  function reposicionaInimigo2() {
    var tempoColisao4 = window.setInterval(reposiciona4, 5000);

    function reposiciona4() {
      window.clearInterval(tempoColisao4);
      tempoColisao4 = null;

      if (fimdejogo == false) {
        $("#fundoGame").append("<div id='inimigo2'></div>");
        $("#inimigo2").css("left", 950).css("top", parseInt(Math.random() * 450));
      }
    }
  }

  // Reposiciona Inimigo 4
  function reposicionaInimigo4() {
    var tempoColisaoInimigo4 = window.setInterval(reposicionaInimigo4_func, 5000);

    function reposicionaInimigo4_func() {
      window.clearInterval(tempoColisaoInimigo4);
      tempoColisaoInimigo4 = null;

      if (fimdejogo == false) {
        $("#fundoGame").append("<div id='inimigo4'></div>");
        $("#inimigo4").css("left", 950).css("top", parseInt(Math.random() * 450));
      }
    }
  }

  // Reposiciona Inimigo 5
  function reposicionaInimigo5() {
    var tempoColisaoInimigo5 = window.setInterval(reposicionaInimigo5_func, 10000);

    function reposicionaInimigo5_func() {
      window.clearInterval(tempoColisaoInimigo5);
      tempoColisaoInimigo5 = null;

      if (fimdejogo == false) {
        if ($("#inimigo5").length === 0) {
          $("#fundoGame").append("<div id='inimigo5'></div>");
          posicaoY5 = parseInt(Math.random() * 450);
          $("#inimigo5").css("left", 950).css("top", posicaoY5);
        }
      }
    }
  }

  // Reposiciona Cristal de Energia
  function reposicionaAmigo() {
    var tempoAmigo = window.setInterval(reposiciona6, 6000);

    function reposiciona6() {
      window.clearInterval(tempoAmigo);
      tempoAmigo = null;

      if (fimdejogo == false) {
        $("#fundoGame").append("<div id='amigo' class='anima3'></div>");
        $("#amigo").css("left", 950).css("top", obterYValidoParaAmigo(950));
      }
    }
  }

  // Reposiciona Cristal de Energia 2
  function reposicionaAmigo2() {
    var tempoAmigo2 = window.setInterval(reposicionaAmigo2_func, 6000);

    function reposicionaAmigo2_func() {
      window.clearInterval(tempoAmigo2);
      tempoAmigo2 = null;

      if (fimdejogo == false) {
        $("#fundoGame").append("<div id='amigo2' class='anima3'></div>");
        $("#amigo2").css("left", 950).css("top", obterYValidoParaAmigo2(950));
      }
    }
  }

  // Placar do Jogo
  function placar() {
  $("#placar").html("<h2>Pontos: " + pontos + " | Cristais Coletados: " + salvos + "</h2>");
}

  // Barra de Energia Dinâmica (CSS com Brilho Neon)
  function energia() {
    $("#energia").removeClass("energia3 energia2 energia1 energia0").addClass("energia" + energiaAtual);
    if (energiaAtual == 0) {
      gameOver();
    }
  }

  // Função GAME OVER
  function gameOver() {
    fimdejogo = true;
    if (musica) {
      try {
        musica.pause();
      } catch (e) { }
    }
    tocarSom(somGameover);

    window.clearInterval(jogo.timer);
    jogo.timer = null;
    window.clearInterval(temporizadorTiroInimigo);
    temporizadorTiroInimigo = null;

    $("#jogador").remove();
    $("#inimigo1").remove();
    $("#inimigo2").remove();
    $("#inimigo3").remove();
    $("#inimigo4").remove();
    $("#inimigo5").remove();
    $("#disparoInimigo").remove();
    $("#amigo").remove();
    $("#amigo2").remove();

    $("#fundoGame").append("<div id='fim'></div>");

    $("#fim").html("<h1>Missão Falhou</h1><p>Sua pontuação final foi: <strong>" + pontos + "</strong></p><p>Cristais de Energia Coletados: <strong>" + salvos + "</strong></p>" + "<div id='reinicia' onClick='reiniciaJogo()'><h3>Jogar Novamente</h3></div>");
  }

}

// Reinicia o Jogo
function reiniciaJogo() {
  var somGameover = document.getElementById("somGameover");
  if (somGameover) {
    try {
      somGameover.pause();
      somGameover.currentTime = 0;
    } catch (e) { }
  }
  $("#fim").remove();
  start();
}