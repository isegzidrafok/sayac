const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { Client } = require("pg");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

client.connect(function(err){
  if (err) {
    console.log("Postgre bağlanamadı:", err);
  } else {
    console.log("Postgre bağlandı");
  }
});
app.use(express.static(path.join(__dirname, "public")));
io.on("connection", function(socket) {
  console.log("Yeni kullanıcı:", socket.id);

  // İlk değer
  client.query("SELECT deger FROM sayac WHERE id=1", function(err, result){
    if (!err) {
      socket.emit("sayac", result.rows[0].deger);
    }
  });

  // Butona basınca
  socket.on("butonaBasti", function(x){

    // 1) Değeri al
    client.query("SELECT deger FROM sayac WHERE id=1", function(err, result){
      if (err) return;

      var yeni = result.rows[0].deger + x;

      // 2) Kaydet
      client.query("UPDATE sayac SET deger=$1 WHERE id=1", [yeni], function(err2){
        if (err2) return;
        io.emit("sayac", yeni);
      });
    });
  });
});
const PORT = process.env.PORT || 3000;

server.listen(PORT, function(){
  console.log("Sunucu çalışıyor:", PORT);
});
