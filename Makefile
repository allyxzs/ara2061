.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara2061 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara2061 demo

grafico:
	./bin/ara2061 grafico > assets/grafico.svg

serve:
	./bin/ara2061 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara2061 grafico > /tmp/ara2061-grafico-check.svg
	diff assets/grafico.svg /tmp/ara2061-grafico-check.svg
	./bin/ara2061 demo > /dev/null
	./bin/ara2061 plan exemplo/cenarios.json > /dev/null

clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
