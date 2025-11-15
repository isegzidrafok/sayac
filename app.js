const express = require("express");
const { Client } = require("pg");

const app = express();
app.use(express.json());

// Render’ın environment variable içindeki URL’si:
const dbUrl = process.env.DATABASE_URL;

const client = new Client({
    connectionString: dbUrl,
});

client.connect();

app.get("/", function(req, res){
    res.send("Sunucu çalışıyor!");
});

app.get("/ekle", function(req, res){
    client.query("UPDATE sayac SET deger = deger + 1 WHERE id = 1", function(err){
        if(err){ 
            res.send("Hata: " + err);
            return;
        }
        res.send("Sayaç arttırıldı");
    });
});

app.get("/goster", function(req, res){
    client.query("SELECT deger FROM sayac WHERE id = 1", function(err, sonuc){
        if(err){
            res.send("Hata: " + err);
            return;
        }
        res.send("Sayaç = " + sonuc.rows[0].deger);
    });
});

const port = process.env.PORT || 3000;
app.listen(port, function(){
    console.log("Sunucu başladı: " + port);
});
