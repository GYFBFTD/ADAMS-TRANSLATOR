from flask import Flask, render_template, request, jsonify
from deep_translator import GoogleTranslator

app = Flask(__name__)
app.config['SECRET_KEY'] = 'translator_secret_key_2024'

@app.route('/')
def index():
    """Render the main translator page."""
    return render_template('translator.html')

@app.route('/translate', methods=['POST'])
def translate():
    """Translate text using GoogleTranslator."""
    data = request.get_json()
    text_to_translate = data.get('text')
    source_lang = data.get('source', 'auto')
    target_lang = data.get('target', 'en')

    if not text_to_translate:
        return jsonify({'error': 'No text provided for translation.'}), 400

    try:
        # Perform the translation
        translated_text = GoogleTranslator(source=source_lang, target=target_lang).translate(text_to_translate)
        return jsonify({'translated_text': translated_text})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)