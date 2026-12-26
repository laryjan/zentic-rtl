        document.addEventListener("DOMContentLoaded", function () {
          var searchInput = document.getElementById("pageSearch");
          var cards = Array.from(document.querySelectorAll("#allPagesGrid > div"));

          searchInput.addEventListener("input", function () {
            var q = searchInput.value.trim().toLowerCase();
            var anyVisible = false;
            cards.forEach(function (card) {
              var items = card.querySelectorAll(".list-group-item");
              var cardHasMatch = false;
              items.forEach(function (item) {
                var match = !q || item.textContent.toLowerCase().indexOf(q) > -1;
                item.style.display = match ? "" : "none";
                if (match) cardHasMatch = true;
              });
              card.style.display = cardHasMatch ? "" : "none";
              if (cardHasMatch) anyVisible = true;
            });
            document.getElementById("noResultsMsg").style.display = anyVisible ? "none" : "block";
          });
        });
