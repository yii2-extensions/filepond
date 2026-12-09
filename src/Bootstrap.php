<?php

declare(strict_types=1);

namespace yii2\extensions\filepond;

use yii\base\{Application, BootstrapInterface};
use yii\i18n\PhpMessageSource;

use function dirname;

/**
 * Registers the `yii.filepond` message source when the application does not configure it.
 *
 * The application runs this class at startup through the `extra.bootstrap` entry of the package, which
 * `yiisoft/yii2-composer` records in `@vendor/yiisoft/extensions.php`, so the widget labels are translated without
 * additional configuration.
 */
final class Bootstrap implements BootstrapInterface
{
    /**
     * Registers the PHP message source of the package unless the category is already configured.
     *
     * @param Application $app Application being bootstrapped.
     */
    public function bootstrap($app): void
    {
        $i18n = $app->getI18n();

        if (isset($i18n->translations[FilePond::TRANSLATION_CATEGORY])) {
            return;
        }

        $i18n->translations[FilePond::TRANSLATION_CATEGORY] = [
            'class' => PhpMessageSource::class,
            'basePath' => dirname(__DIR__) . '/messages',
            'sourceLanguage' => 'en-US',
        ];
    }
}
